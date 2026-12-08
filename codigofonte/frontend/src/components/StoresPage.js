import React, { useEffect, useState } from "react";
import {
  createStore,
  deleteStore,
  fetchStores,
  updateStore,
} from "../services/graphql";
import StoreMap from "./StoreMap";
import "./StoresPage.css";

const StoresPage = () => {
  const [stores, setStores] = useState([]);
  const [filteredStores, setFilteredStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Estados do Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [storeToDelete, setStoreToDelete] = useState(null);

  // Estados do Formulário e Validação de CEP
  const [formData, setFormData] = useState({
    id: null,
    name: "",
    cep: "",
    rua: "",
    numero: "",
    cidade: "",
    estado: "",
  });
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState("");
  // Estado para erros de formulário (ex: falha ao salvar)
  const [formError, setFormError] = useState(""); // <-- NOVO ESTADO

  // Função para carregar as lojas da API
  const loadStores = async () => {
    try {
      setIsLoading(true);
      const data = await fetchStores();
      setStores(data);
    } catch (error) {
      console.error("Falha ao carregar lojas:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Carrega as lojas quando o componente é montado
  useEffect(() => {
    loadStores();
  }, []);

  // Filtra as lojas com base no termo de busca
  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filteredData = (stores || []).filter(
      (item) =>
        (item.name && item.name.toLowerCase().includes(lowercasedFilter)) ||
        (item.cidade && item.cidade.toLowerCase().includes(lowercasedFilter)) ||
        (item.cep && item.cep.includes(lowercasedFilter))
    );
    setFilteredStores(filteredData);
  }, [searchTerm, stores]);

  // Prepara o formulário quando o modal é aberto (para criar ou editar)
  useEffect(() => {
    if (isModalOpen) {
      if (editingStore) {
        // Modo de edição: preenche com dados da loja
        setFormData({
          id: editingStore.id,
          name: editingStore.name || "",
          cep: editingStore.cep || "",
          rua: editingStore.rua || "",
          numero: editingStore.numero || "",
          cidade: editingStore.cidade || "",
          estado: editingStore.estado || "",
        });
      } else {
        // Modo de criação: formulário em branco
        setFormData({
          id: null,
          name: "",
          cep: "",
          rua: "",
          numero: "",
          cidade: "",
          estado: "",
        });
      }
    } else {
      // Limpa o formulário e erros quando o modal fecha
      setCepError("");
      setFormError(""); // <-- LIMPA ERRO DO FORMULÁRIO
      setCepLoading(false);
    }
  }, [isModalOpen, editingStore]);

  // Manipulador de mudança para campos normais do formulário
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Manipulador de mudança específico para o CEP com validação
  const handleCepChange = async (e) => {
    const newCep = e.target.value;
    setFormData((prev) => ({ ...prev, cep: newCep }));

    const cleanCep = newCep.replace(/\D/g, "");

    if (cleanCep.length !== 8) {
      setCepError("");
      setFormData((prev) => ({ ...prev, rua: "", cidade: "", estado: "" }));
      return;
    }

    setCepLoading(true);
    setFormError(""); // Limpa erros ao digitar
    setCepError("");
    try {
      const response = await fetch(
        `https://viacep.com.br/ws/${cleanCep}/json/`
      );
      if (!response.ok) throw new Error("Falha na rede ao buscar CEP.");

      const data = await response.json();

      if (data.erro) {
        setCepError("CEP não encontrado.");
        setFormData((prev) => ({ ...prev, rua: "", cidade: "", estado: "" }));
      } else {
        setFormData((prev) => ({
          ...prev,
          rua: data.logradouro || "",
          cidade: data.localidade || "",
          estado: data.uf || "",
        }));
      }
    } catch (error) {
      console.error("Erro na busca de CEP:", error);
      setCepError("Erro ao buscar CEP. Tente novamente.");
    } finally {
      setCepLoading(false);
    }
  };

  // ==========================================================
  // CORREÇÃO: Adicionado Try...Catch e setFormError
  // ==========================================================
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Limpa erros antigos
    setFormError("");
    
    if (cepLoading) {
      setFormError("Aguarde a validação do CEP terminar.");
      return;
    }
    if (cepError) {
      setFormError("Por favor, corrija o CEP antes de salvar.");
      return;
    }

    // Os dados já estão brutos, o que é o correto
    const storeData = {
      name: formData.name,
      cep: formData.cep,
      rua: formData.rua,
      numero: formData.numero,
      cidade: formData.cidade,
      estado: formData.estado,
    };

    try {
      if (editingStore) {
        // Envia dados brutos para o serviço
        await updateStore(editingStore.id, storeData);
      } else {
        // Envia dados brutos para o serviço
        await createStore(storeData);
      }
      setIsModalOpen(false);
      setEditingStore(null);
      loadStores(); // Recarrega a lista
    } catch (error) {
      // Captura o erro do 'graphql.js' (que agora lança erros)
      console.error("Falha ao salvar loja:", error);
      setFormError(`Falha ao salvar: ${error.message}`); // <-- MOSTRA O ERRO NO MODAL
    }
  };

  // Confirmação e execução da exclusão
  const handleDeleteConfirm = async () => {
    if (!storeToDelete) return;
    try {
      await deleteStore(storeToDelete.id);
      setIsDeleteModalOpen(false);
      setStoreToDelete(null);
      loadStores(); // Recarrega a lista
    } catch (error) {
      console.error("Falha ao excluir loja:", error);
      // Idealmente, mostrar este erro na tela também
    }
  };

  // Funções para abrir os modais
  const openAddModal = () => {
    setEditingStore(null);
    setIsModalOpen(true);
  };
  const openEditModal = (store) => {
    setEditingStore(store);
    setIsModalOpen(true);
  };
  const openDeleteModal = (store) => {
    setStoreToDelete(store);
    setIsDeleteModalOpen(true);
  };

  // Estatísticas calculadas
  const totalStores = stores.length;
  const storesWithMap = stores.filter(s => s.cep && s.cidade).length;

  return (
    <div className="stores-page-container fade-in">
      <div className="page-header">
        <h1 className="page-title">Gerir Lojas</h1>
        <p className="page-subtitle">
          Adicione, edite e remova as lojas do seu sistema.
        </p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">🏪</div>
          <div className="stat-content">
            <h3>{totalStores}</h3>
            <p>Total de Lojas</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🗺️</div>
          <div className="stat-content">
            <h3>{storesWithMap}</h3>
            <p>Com Localização</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔍</div>
          <div className="stat-content">
            <h3>{filteredStores.length}</h3>
            <p>Lojas Filtradas</p>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="stores-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por nome, cidade ou CEP..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="actions-container">
          <button className="create-button" onClick={openAddModal}>
            ➕ Adicionar Loja
          </button>
        </div>
      </div>

      <div className="stores-grid-container">
        {isLoading ? (
          <div className="loading-message">A carregar lojas...</div>
        ) : filteredStores.length > 0 ? (
          filteredStores.map((store) => (
            <div key={store.id} className="store-card">
              <div className="store-card-header">
                <h3>{store.name}</h3>
                <div className="store-actions">
                  <button
                    className="edit-btn"
                    onClick={() => openEditModal(store)}
                    title="Editar loja"
                  >
                    ✏️
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => openDeleteModal(store)}
                    title="Excluir loja"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <div className="store-info">
                <p><strong>Endereço:</strong> {store.rua}, {store.numero}</p>
                <p><strong>Cidade:</strong> {store.cidade} - {store.estado}</p>
                <p><strong>CEP:</strong> {store.cep}</p>
              </div>

              <div className="store-map">
                <StoreMap
                  cep={store.cep}
                  rua={store.rua}
                  cidade={store.cidade}
                  estado={store.estado}
                  name={store.name}
                />
              </div>
            </div>
          ))
        ) : (
          <div className="no-data-message">
            Nenhuma loja encontrada.
          </div>
        )}
      </div>

      {/* Modal de Adicionar/Editar Loja */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{editingStore ? "Editar Loja" : "Adicionar Nova Loja"}</h2>
            
            {/* Mensagem de Erro do Formulário */}
            {formError && (
              <div className="form-error-message">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-input-group">
                <label htmlFor="name">Nome da Loja *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={`form-input-group ${cepError ? "error" : ""}`}>
                <label htmlFor="cep">CEP *</label>
                <div className="cep-input-wrapper">
                  <input
                    type="text"
                    id="cep"
                    name="cep"
                    value={formData.cep}
                    onChange={handleCepChange}
                    required
                    maxLength="9"
                    placeholder="00000-000"
                  />
                  {cepLoading && <div className="cep-status loading"></div>}
                </div>
                {cepError && (
                  <span className="cep-error-message">{cepError}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-input-group" style={{ flex: 3 }}>
                    <label htmlFor="rua">Rua *</label>
                    <input
                        type="text"
                        id="rua"
                        name="rua"
                        value={formData.rua}
                        onChange={handleChange}
                        required
                        readOnly={cepLoading}
                    />
                </div>
                <div className="form-input-group" style={{ flex: 1 }}>
                    <label htmlFor="numero">Número *</label>
                    <input
                        type="text"
                        id="numero"
                        name="numero"
                        value={formData.numero}
                        onChange={handleChange}
                        required
                    />
                </div>
              </div>

              <div className="form-input-group">
                <label htmlFor="cidade">Cidade *</label>
                <input
                  type="text"
                  id="cidade"
                  name="cidade"
                  value={formData.cidade}
                  onChange={handleChange}
                  required
                  readOnly={cepLoading}
                />
              </div>
              <div className="form-input-group">
                <label htmlFor="estado">Estado *</label>
                <input
                  type="text"
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  required
                  readOnly={cepLoading}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="save-button"
                  disabled={cepLoading}
                >
                  {cepLoading ? "A validar..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {isDeleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content confirmation-modal">
            <h2>Confirmar Exclusão</h2>
            <p>
              Tem a certeza de que deseja excluir a loja{" "}
              <strong>"{storeToDelete?.name}"</strong>? Esta ação não pode ser
              desfeita.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setIsDeleteModalOpen(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="delete-confirm-button"
                onClick={handleDeleteConfirm}
              >
                Confirmar Exclusão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoresPage;