# Deployment & Cloud Architecture Guide

## 1. Local Kubernetes Deployment (Minikube)
try running the command again in your Administrator PowerShell:

minikube start
minikube tunnel
You have successfully generated the configuration files. Follow these steps to deploy locally:


### Step 1: Build Docker Images
We need to build the images inside Minikube's environment.

**For Windows PowerShell:**
```powershell
# 1. Point terminal to Minikube's Docker daemon
& minikube -p minikube docker-env --shell powershell | Invoke-Expression

# 2. Build Backend
docker build -t nxt-backend:v1 ./server

# 3. Build Frontend
# (Note: Frontend Dockerfile has REACT_APP_API_URL=http://127.0.0.1:5000)
docker build -t nxt-frontend:v1 .
```

### Step 2: Deploy to Cluster
```powershell
# Apply all manifests
kubectl apply -f k8s/

# Watch pods starting
kubectl get pods -w
```

### Step 3: Access Application (The Tunnel Method)
**Prerequisite:** Ensure `minikube tunnel` is running in a separate Administrator window.

```powershell
# 1. Check services
kubectl get svc

# 2. Access App
# Frontend: http://127.0.0.1
# Backend: http://127.0.0.1:5000
```
Open your browser to: **http://127.0.0.1**

---

## 2. Cloud Architecture (AWS Production)

Based on the "Enterprise E-Commerce Architecture", here is how we move to the cloud:

```mermaid
graph TD
    User((User)) -->|HTTPS| CloudFront[AWS CloudFront CDN]
    CloudFront -->|Statics| S3[S3 Bucket - React Frontend]
    CloudFront -->|API Calls| ALB[Application LoadBalancer]
    
    subgraph "AWS Cloud (VPC)"
        ALB -->|Route| EKS[Amazon EKS Cluster]
        
        subgraph "EKS (Kubernetes)"
            PodFront[Frontend Pods]
            PodBack[Backend Pods]
            
            PodFront -.-> PodBack
        end
        
        PodBack -->|Read/Write| Mongo[MongoDB Atlas / DocumentDB]
        PodBack -->|Cache| Redis[ElastiCache Redis]
    end
    
    subgraph "DevOps Pipeline"
        Dev[Developer] -->|Push| GitHub[GitHub Repo]
        GitHub -->|Trigger| Actions[GitHub Actions]
        Actions -->|Build| ECR[Amazon ECR]
        Actions -->|Deploy| EKS
    end
```

### Key Components:
1.  **Frontend Hosting**: In production, we don't usually run React in a Docker container behind a LoadBalancer. Instead, we build static files and host them on **S3 + CloudFront** for global speed (CDN).
2.  **Backend Hosting**: The Node.js server runs in **EKS (Elastic Kubernetes Service)** pods, auto-scaling based on CPU usage.
3.  **Database**: Managed **MongoDB Atlas** (peered to VPC) is preferred over self-hosted Mongo in K8s for reliability.
4.  **CI/CD**: GitHub Actions automatically builds the Docker image, pushes to ECR (Registry), and tells EKS to restart with the new image.
