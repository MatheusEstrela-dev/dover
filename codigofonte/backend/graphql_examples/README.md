# Exemplos GraphQL - Sistema Dover ERP

Esta pasta contém exemplos organizados de queries, mutations e subscriptions GraphQL para o Sistema Dover ERP.

## Estrutura

```
graphql_examples/
├── README.md                    # Este arquivo
├── auth/                        # Exemplos de autenticação
│   ├── login.graphql
│   └── register.graphql
├── users/                       # Exemplos de usuários
│   ├── queries.graphql
│   └── mutations.graphql
├── products/                    # Exemplos de produtos
│   ├── queries.graphql
│   └── mutations.graphql
├── orders/                      # Exemplos de pedidos
│   ├── queries.graphql
│   ├── mutations.graphql
│   └── subscriptions.graphql
├── stores/                      # Exemplos de lojas
│   ├── queries.graphql
│   └── mutations.graphql
├── reports/                     # Exemplos de relatórios
│   └── dashboard.graphql
└── complete/                    # Exemplos completos
    ├── full_examples.graphql
    └── integration_tests.graphql
```

## Como Usar

1. **Desenvolvimento**: Use os exemplos específicos de cada módulo
2. **Testes**: Use os exemplos completos para testes de integração
3. **Documentação**: Consulte os exemplos para entender a API

## Convenções

- **Queries**: Prefixo `Get` ou `List`
- **Mutations**: Prefixo `Create`, `Update`, `Delete`
- **Subscriptions**: Prefixo `On` ou `Subscribe`
- **Variáveis**: Sempre documentadas com comentários
