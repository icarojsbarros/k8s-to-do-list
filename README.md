# ☸️ Kubernetes To-Do List: Arquitetura de Microsserviços Resiliente

![Kubernetes](https://img.shields.io/badge/kubernetes-%23326ce5.svg?style=for-the-badge&logo=kubernetes&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)

> Projeto de portfólio DevOps demonstrando uma arquitetura de microsserviços resiliente em Kubernetes, com foco em **SRE**, **DevSecOps** e boas práticas de orquestração.

A aplicação exibe um **Dashboard em tempo real** com métricas do contêiner (**Pod ID** e **consumo de memória**) para evidenciar **Load Balancing**, **Self-Healing** e **orquestração automática**.

---

## 🏗️ Arquitetura

O projeto utiliza uma arquitetura de **Microsserviços Stateless**, onde uma aplicação **Node.js** (escalável horizontalmente) atua como **API e Frontend**, comunicando-se com um banco de dados **Stateful (MongoDB)** gerenciado via **StatefulSet**.

```mermaid
graph LR
    User["Usuário / Browser"] -->|"HTTP :3000"| ServiceNode["Service node-app-service"]

    subgraph Cluster["Cluster Kubernetes"]
        ServiceNode -->|"Load Balance"| PodApp1["Pod Node App - Replica 1"]
        ServiceNode -->|"Load Balance"| PodApp2["Pod Node App - Replica 2"]

        PodApp1 -->|"TCP :27017"| ServiceMongo["Service mongo-service"]
        PodApp2 -->|"TCP :27017"| ServiceMongo

        ServiceMongo --> PodMongo["Pod mongo-0"]
        PodMongo -->|"Mount /data/db"| PVC["Persistent Volume"]
    end
```

---

## 🚀 Diferenciais Técnicos (Engenharia DevOps)

Este projeto aplica os pilares do **Well-Architected Framework** para Kubernetes:

### 1. Resiliência e Self-Healing
- **Liveness Probes:** reinício automático de Pods em estado de deadlock.
- **Startup Probes:** proteção contra falhas durante inicialização lenta (*Cold Start*).
- **Readiness Probes:** tráfego liberado apenas quando a aplicação está pronta, permitindo **Zero Downtime Deployments**.

### 2. Escalabilidade e Alta Disponibilidade
- **ReplicaSet:** múltiplas réplicas da aplicação para tolerância a falhas de nó.
- **Rolling Update:** estratégia de deploy contínuo sem indisponibilidade do serviço.

### 3. Persistência de Dados (Stateful)
- **Identidade de Rede Estável:** uso de StatefulSet garantindo hostname fixo (`mongo-0`).
- **PersistentVolumeClaims (PVC):** dados persistem mesmo após recriação dos Pods.

### 4. Segurança (DevSecOps)
- **Imutabilidade:** ConfigMaps e Secrets definidos com `immutable: true`, prevenindo *Configuration Drift*.
- **Non-Root User:** containers executando com usuário `node` (UID 1000).
- **Filesystem Read-Only:** redução da superfície de ataque contra RCEs.

---

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js (Express)
- **Database:** MongoDB 6.0
- **Orchestration:** Kubernetes (Kind)
- **Container Engine:** Docker
- **IaC:** Kubernetes Manifests (YAML)

---

## ⚙️ Como Executar Localmente

### Pré-requisitos

- Docker Desktop
- Kind (Kubernetes in Docker)
- kubectl

### Passo a Passo

1. **Clone o repositório:**

```bash
git clone https://github.com/icarojsbarros/k8s-to-do-list.git
cd k8s-to-do-list
```

2. **Crie o cluster Kubernetes (caso não tenha):**

```bash
kind create cluster --name my-cluster
```

3. **Build da imagem Docker:**

> ⚠️ Como o Kind roda em contêiner, a imagem precisa ser construída localmente.

```bash
cd app
docker build -t meu-app-node:v1.0.0 .
cd ..
```

4. **Carregue a imagem para o cluster Kind:**

```bash
kind load docker-image meu-app-node:v1.0.0 --name my-cluster
```

5. **Configuração de Secrets:**

Por segurança, o arquivo real de segredos está no `.gitignore`.

```bash
# Copie o template de exemplo
cp k8s/secret-example.txt k8s/secret-real.yaml
```

- Edite `k8s/secret-real.yaml` inserindo suas credenciais em **Base64**.

6. **Aplique os manifestos Kubernetes:**

```bash
# Aplique o secret primeiro
kubectl apply -f k8s/secret-real.yaml

# Aplique o restante da infraestrutura
kubectl apply -f k8s/
```

7. **Acesse a aplicação:**

```bash
kubectl port-forward service/node-app-service 3000:80
```

➡️ Acesse em: **http://localhost:3000**

---

## 🧪 Como Testar a Resiliência (Demo)

### 1. Teste de Persistência (Stateful)

- Adicione uma tarefa (ex: `Estudar Kubernetes`).
- Delete o Pod do banco de dados:

```bash
kubectl delete pod mongo-0
```

- O Kubernetes recriará o Pod automaticamente.
- Ao atualizar a página, a tarefa **continuará salva**, comprovando o uso de PVC.

### 2. Teste de Load Balancing

- Abra a aplicação em múltiplas abas (ou modo anônimo).
- Observe o campo **Pod ID** no dashboard.
- O valor alternará entre Pods distintos, provando a distribuição de tráfego pelo Service.

---

## 📂 Estrutura do Projeto

```text
├── app/                  # Código-fonte da aplicação
│   ├── Dockerfile        # Multi-stage build (otimizado e seguro)
│   ├── package.json      # Dependências Node.js
│   └── server.js         # Backend API + Frontend
├── k8s/                  # Infraestrutura como Código (IaC)
│   ├── 01-config.yaml    # ConfigMaps e Secrets (Imutáveis)
│   ├── 02-mongo.yaml     # StatefulSet, Headless Service e PVC
│   └── 03-app.yaml       # Deployment, Probes e Service
└── README.md             # Documentação do projeto
```

---

<p align="center">
  Desenvolvido por <strong>Ícaro Barros</strong> como projeto de portfólio DevOps.<br/>
  <a href="https://linkedin.com/in/icarojsbarros">LinkedIn</a> • 
  <a href="https://github.com/icarojsbarros">GitHub</a>
</p>

