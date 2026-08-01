# documentacao-api Specification

## Purpose

Expõe documentação machine-readable e navegável do contrato da API REST, para que consumidores externos (frontends, integradores futuros) descubram endpoints, formatos de requisição/resposta e condições de erro sem precisar ler o código-fonte das rotas.

## Requirements

### Requirement: Documento OpenAPI disponível
A API SHALL expor um documento machine-readable no formato OpenAPI descrevendo todo endpoint REST existente (caminho, método HTTP, parâmetros/body de requisição, respostas possíveis).

#### Scenario: Requisição ao documento OpenAPI
- **WHEN** um cliente faz `GET /openapi.json`
- **THEN** a API responde 200 com um documento OpenAPI válido, listando todos os endpoints existentes dos módulos de ano letivo, turma, aluno e matrícula.

### Requirement: UI interativa de documentação
A API SHALL expor uma interface navegável em navegador para explorar os endpoints descritos no documento OpenAPI.

#### Scenario: Acesso à UI de documentação
- **WHEN** um cliente acessa `GET /docs` num navegador
- **THEN** a API retorna uma página interativa listando todos os endpoints, permitindo inspecionar o schema de requisição/resposta de cada um.

### Requirement: Documentação consistente com a validação
O schema de requisição documentado para cada endpoint SHALL corresponder às regras de validação de fato aplicadas pela API para o body/query daquele endpoint.

#### Scenario: Endpoint com campo obrigatório
- **WHEN** a validação de um endpoint exige um campo (ex.: `nomeCompleto` no cadastro de aluno)
- **THEN** o documento OpenAPI para aquele endpoint marca o mesmo campo como obrigatório.

### Requirement: Documentação dos formatos de erro
O documento OpenAPI SHALL descrever os formatos de resposta de erro já retornados pela API (erro de validação, não encontrado, conflito).

#### Scenario: Erro de validação documentado
- **WHEN** um cliente inspeciona a documentação de um endpoint que valida entrada
- **THEN** as respostas documentadas incluem o formato de erro 400 (`{ error, fields }`) já retornado pelo tratamento de erros da API.

#### Scenario: Erro de recurso não encontrado documentado
- **WHEN** um cliente inspeciona a documentação de um endpoint que busca um recurso por id
- **THEN** as respostas documentadas incluem o formato de erro 404 (`{ error }`) já retornado pela API.
