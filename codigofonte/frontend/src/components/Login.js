import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo-dover.jpg";
// Importar as funções de auth do seu serviço graphql
// (Ajuste o caminho se 'services/graphql.js' estiver em outro lugar)
import { loginUser, registerUser } from "../services/graphql";

const logodover = logo;
// --- Ícones em SVG ---
const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const MailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
    <polyline points="22,6 12,13 2,6"></polyline>
  </svg>
);

const LockIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);
// --- Fim dos Ícones ---

export default function Login() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("login"); // 'login' ou 'cadastro'

  // --- Estados do Formulário ---
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // --- Estados de API ---
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // --- Estado para mensagem de sucesso no cadastro ---
  const [registerSuccess, setRegisterSuccess] = useState(false);


  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setRegisterSuccess(false); // Limpa msg de sucesso anterior
    console.log(`[DEBUG Login] Iniciando ${activeTab}...`); // Log de início

    try {
      let authData;

      if (activeTab === "login") {
        console.log("[DEBUG Login] Chamando loginUser...");
        authData = await loginUser(email, password);
        console.log("[DEBUG Login] loginUser retornou:", authData);

        console.log("[DEBUG Login] Verificando resposta de login:", authData);
        if (authData && authData.accessToken) {
          console.log("[DEBUG Login] Login válido. Salvando token e user...");
          localStorage.setItem("authToken", authData.accessToken);
          if (authData.user) {
               localStorage.setItem("user", JSON.stringify(authData.user));
               console.log("[DEBUG Login] User salvo:", authData.user);
          } else {
               console.warn("[DEBUG Login] Aviso: Resposta de login não continha dados do usuário.");
          }
          setLoading(false);
          console.log("[DEBUG Login] Navegando para /inicio...");
          navigate("/inicio");
          console.log("[DEBUG Login] Navegação chamada.");
        } else {
          console.error("[DEBUG Login] Resposta inválida recebida (login):", authData);
          throw new Error("Resposta de autenticação inválida.");
        }

      } else { // activeTab === "cadastro"
        console.log("[DEBUG Login] Chamando registerUser...");
        if (password !== confirmPassword) {
          throw new Error("As senhas não conferem.");
        }
        // A função registerUser agora retorna os dados do usuário criado, mas sem token
        // ou retorna o objeto com token se o backend ainda o enviar.
        // Vamos assumir que ela retorna algo como { user: {...} } ou { accessToken: ..., user: ... }
        authData = await registerUser(name, email, password);
        console.log("[DEBUG Login] registerUser retornou:", authData);

        // --- ALTERAÇÃO AQUI ---
        // Verificar se o cadastro foi bem sucedido (assumindo que retorna user)
        if (authData && authData.user) {
             console.log("[DEBUG Login] Cadastro bem-sucedido:", authData.user);
             setRegisterSuccess(true); // Mostra mensagem de sucesso
             setActiveTab("login"); // Muda para a aba de login
             // Limpa campos do formulário de cadastro
             setName("");
             // Mantém email e senha para facilitar o login, ou limpa se preferir:
             // setEmail("");
             // setPassword("");
             setConfirmPassword("");
        } else {
             // Se o backend retornar erro ou resposta inesperada
             console.error("[DEBUG Login] Resposta inválida recebida (cadastro):", authData);
             throw new Error(authData?.message || "Erro durante o cadastro. Verifique os dados.");
        }
        setLoading(false); // Finaliza o loading após cadastro
        // --- FIM DA ALTERAÇÃO ---
      }

    } catch (err) {
      // --- Erro ---
      console.error(`[DEBUG Login] Erro durante ${activeTab}:`, err);
      setLoading(false);
      setError(err.message || "Ocorreu um erro. Tente novamente.");
    }
  };

  // --- Estilos ---
  const pageStyle = {
    display: "flex",
    height: "100vh",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#01122c",
    color: "#e6f1ff",
  };

  const leftPanelStyle = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
  };

  const logoContainerStyle = {
    textAlign: 'center'
  };

  const rightPanelStyle = {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "2rem",
  };

  const formCardStyle = {
    width: "100%",
    maxWidth: "450px",
    padding: "2.5rem",
    background: "rgba(25, 47, 89, 0.5)",
    backdropFilter: "blur(10px)",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  };

  const tabContainerStyle = {
    display: "flex",
    marginBottom: "2rem",
  };

  const tabStyle = (isActive) => ({
    padding: "0.5rem 1rem",
    marginRight: "1rem",
    cursor: "pointer",
    background: "none",
    border: "none",
    color: isActive ? "#64ffda" : "#8892b0",
    fontSize: "1.1rem",
    fontWeight: "600",
    borderBottom: isActive ? "2px solid #64ffda" : "2px solid transparent",
    transition: "all 0.3s ease",
  });

  const inputGroupStyle = {
    position: "relative",
    marginBottom: "1.5rem",
  };

  const logoImageStyle = {
    width: "100%",
    maxWidth: "1000px",
    height: "auto",
    border: 'none'
  };

  const inputStyle = {
    width: "100%",
    padding: "1rem 1rem 1rem 3rem",
    background: "rgba(10, 25, 47, 0.7)",
    border: "1px solid #19355f",
    borderRadius: "8px",
    color: "#e6f1ff",
    fontSize: "1rem",
    boxSizing: 'border-box'
  };

  const iconStyle = {
    position: "absolute",
    left: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#8892b0",
  };

  const buttonStyle = {
    width: "100%",
    padding: "1rem",
    fontSize: "1.1rem",
    fontWeight: "bold",
    color: "#0a192f",
    backgroundColor: "#64ffda",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginTop: "1rem",
    transition: "background-color 0.3s ease",
    opacity: loading ? 0.7 : 1, // Feedback de loading
  };

  // Estilo para a mensagem de erro
  const errorStyle = {
    background: "rgba(255, 0, 0, 0.1)",
    border: "1px solid #e53e3e",
    color: "#fed7d7",
    padding: "1rem",
    borderRadius: "8px",
    marginBottom: "1.5rem",
    textAlign: "center",
    fontSize: "0.9rem"
  };

  // Estilo para a mensagem de sucesso
   const successStyle = {
      background: "rgba(0, 255, 100, 0.1)",
      border: "1px solid #2f855a", // Cor verde escura
      color: "#c6f6d5", // Cor verde clara
      padding: "1rem",
      borderRadius: "8px",
      marginBottom: "1.5rem",
      textAlign: "center",
      fontSize: "0.9rem"
    };

  return (
    <div style={pageStyle}>
      <div style={leftPanelStyle}>
        <div style={logoContainerStyle}>
            <img src={logodover} alt="Logo Dover ERP" style={logoImageStyle} />
        </div>
      </div>
      <div style={rightPanelStyle}>
        <div style={formCardStyle}>
          <div style={tabContainerStyle}>
            <button
              style={tabStyle(activeTab === "cadastro")}
              onClick={() => {
                setActiveTab("cadastro");
                setError(null);
                setRegisterSuccess(false); // Limpa msg sucesso
              }}
            >
              Cadastro
            </button>
            <button
              style={tabStyle(activeTab === "login")}
              onClick={() => {
                setActiveTab("login");
                setError(null);
                setRegisterSuccess(false); // Limpa msg sucesso
              }}
            >
              Login
            </button>
          </div>

          {/* Exibição de Erro */}
          {error && (
            <div style={errorStyle}>
              {error}
            </div>
          )}

          {/* Exibição de Sucesso no Cadastro */}
          {registerSuccess && (
               <div style={successStyle}>
                 Cadastro realizado com sucesso! Você já pode fazer o login.
               </div>
          )}


          <form onSubmit={handleSubmit}>
            {activeTab === "cadastro" && (
              <div style={inputGroupStyle}>
                <span style={iconStyle}><UserIcon /></span>
                <input
                  style={inputStyle}
                  type="text"
                  placeholder="Nome Completo"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}

            <div style={inputGroupStyle}>
                <span style={iconStyle}><MailIcon /></span>
              <input
                style={inputStyle}
                type="email"
                placeholder="E-mail"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div style={inputGroupStyle}>
              <span style={iconStyle}><LockIcon /></span>
              <input
                style={inputStyle}
                type="password"
                placeholder="Senha"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {activeTab === "cadastro" && (
              <div style={inputGroupStyle}>
                <span style={iconStyle}><LockIcon /></span>
                <input
                  style={inputStyle}
                  type="password"
                  placeholder="Confirmar Senha"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            )}

            <button style={buttonStyle} type="submit" disabled={loading}>
              {loading
                ? "Carregando..."
                : (activeTab === "login" ? "Entrar" : "Cadastrar")
              }
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}