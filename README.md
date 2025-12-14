# ☸️ Kubernetes To-Do List: Arquitetura de Microsserviços Resiliente

![Kubernetes](https://img.shields.io/badge/kubernetes-%23326ce5.svg?style=for-the-badge&logo=kubernetes&logoColor=white)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white)

> Projeto de portfólio DevOps demonstrando uma arquitetura de microsserviços resiliente em Kubernetes, com foco em **SRE**, segurança e boas práticas de orquestração.

A aplicação exibe um **Dashboard em tempo real** com métricas do contêiner (Pod ID e consumo de memória) para evidenciar **Load Balancing**, **Self-Healing** e **orquestração**.

---

## 🏗️ Arquitetura

O projeto utiliza o padrão **Sidecar / Microservices**, onde uma aplicação **Node.js** atua como **API + Frontend**, comunicando-se com um banco de dados **Stateful (MongoDB)**.

```mermaid
graph LR
    User(Usuário / Browser) -->|HTTP :3000| ServiceNode[Service: node-app-service]

    subgraph Cluster Kubernetes
        ServiceNode -->|Load Balance| PodApp1[Pod: Node App (Réplica 1)]
        ServiceNode -->|Load Balance| PodApp2[Pod: Node App (Réplica 2)]

        PodApp1 -->|TCP :27017| ServiceMongo[Service: mongo-service]
        PodApp2 -->|TCP :27017| ServiceMongo

        ServiceMongo --> PodMongo[Pod: MongoDB]
        PodMongo -->|Mount Path /data/db| PVC[(Persistent Volume)]
    end
```

---

## 🚀 Diferenciais Técnicos (Engenharia DevOps)

Este projeto aplica os pilares do **Well-Architected Framework** para Kubernetes:

### 1. Resiliência e Self-Healing
- **Liveness Probes:** reinício automático de Pods em estado de falha (deadlock).
- **Readiness Probes:** tráfego enviado apenas quando a aplicação está pronta, permitindo **Zero Downtime Deployments**.
- **ReplicaSet:** múltiplas réplicas para alta disponibilidade da aplicação stateless.

### 2. Eficiência de Recursos
- **Resource Requests & Limits:** controle de CPU e memória, evitando *Noisy Neighbor* e garantindo QoS adequado.

### 3. Persistência de Dados (Stateful)
- **PersistentVolumeClaims (PVC):** dados do MongoDB preservados mesmo após recriação dos Pods.

### 4. Segurança e Otimização de Imagem
- **Multi-Stage Build:** imagens Docker menores e mais seguras.
- **Non-Root User:** containers executando com usuário `node` (UID 1000), reduzindo a superfície de ataque.

---

## 🛠️ Tecnologias Utilizadas

- **Runtime:** Node.js (Express)
- **Database:** MongoDB 6.0
- **Orchestration:** Kubernetes (Kind / Minikube)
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
kind create cluster --name meu-cluster
```

3. **Build da imagem Docker:**

> ⚠️ É necessário construir a imagem localmente antes de enviá-la para o cluster.

```bash
cd app
docker build -t meu-app-node:v2 .
cd ..
```

4. **Carregue a imagem para o cluster Kind:**

```bash
kind load docker-image meu-app-node:v2 --name meu-cluster
```

5. **Configuração de Secrets:**

Por segurança, os segredos não estão versionados no repositório.

```bash
cp k8s/secret-example.yaml k8s/secret-real.yaml
```

- (Opcional) Edite o arquivo `k8s/secret-real.yaml` com suas credenciais.
- O comando `kubectl apply -f k8s/` aplicará automaticamente o novo arquivo.

6. **Aplique os manifestos Kubernetes:**

```bash
kubectl apply -f k8s/
```

7. **Acesse a aplicação via Port Forward:**

```bash
kubectl port-forward service/node-app-service 3000:80
```

➡️ Acesse no navegador: **http://localhost:3000**

---

## 🧪 Como Testar a Resiliência (Demo)

### 1. Teste de Persistência de Dados

- Adicione uma tarefa na aplicação (ex: `Estudar Kubernetes`).
- Delete o Pod do banco de dados:

```bash
kubectl delete pod -l app=mongo
```

- O Kubernetes recriará o Pod automaticamente.
- Ao atualizar a página, a tarefa **continuará salva** (PVC em ação).

### 2. Teste de Load Balancing

- Abra a aplicação em várias abas ou atualize a página repetidamente.
- Observe o campo **Pod ID** no dashboard.
- O valor alternará entre os Pods, comprovando a distribuição de carga pelo Service.

---

## 📂 Estrutura do Projeto

```text
├── app/                  # Código-fonte da aplicação
│   ├── Dockerfile        # Multi-stage build (otimizado)
│   ├── package.json      # Dependências Node.js
│   └── server.js         # Backend + Dashboard Frontend
├── k8s/                  # Infraestrutura como Código (IaC)
│   ├── 01-config.yaml    # ConfigMaps e Secrets
│   ├── 02-mongo.yaml     # StatefulSet, PVC e Services
│   └── 03-app.yaml       # Deployment, Probes e Services
└── README.md             # Documentação do projeto
```

---

<p align="center">
  Desenvolvido por <strong>Ícaro Barros</strong> como projeto de portfólio DevOps.<br/>
  <a href="https://linkedin.com/in/icarojsbarros">LinkedIn</a> •
  <a href="https://github.com/icarojsbarros">GitHub</a>
</p>

