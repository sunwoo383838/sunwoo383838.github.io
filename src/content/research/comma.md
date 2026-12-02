---
category: project
title: "감정일기 기반 심리상담 및 분석 플랫폼"
subtitle: "산학협력 외주 개발 · COMMA"
summary: "개발팀 팀장으로 참여해 Spring Cloud 기반 마이크로서비스를 개발하고, Kubernetes 분산 노드 환경에 배포했다. 개발·운영 환경 분리부터 컨테이너 빌드 및 배포 자동화, 장애 대응, 통합 모니터링 환경까지 구축했다."
date: 2024-08-01
period: "2024년 2월 – 8월"
status: "산학협력 · 외주 개발"
tag: "분산 시스템 · 클라우드 네이티브"
stack: "Java · Spring Cloud · Kubernetes · Vue · Ionic · Grafana"
visual: groups
image: ./comma-assets/architecture.png
links:
  code: "https://github.com/nexmotion-lab/comma-deployment"
---

**기간:** 2024년 2월 – 8월  
**담당 역할:** 개발팀 팀장 · 백엔드 아키텍처 설계 및 개발 · 배포 인프라 구축

감정일기 작성과 심리상담 및 분석 기능을 제공하는 모바일 플랫폼을 개발했다. 산학협력 외주 프로젝트의 개발팀 팀장으로 참여했으며, 애플리케이션 개발뿐 아니라 개발 환경 구성과 실제 서비스 운영을 위한 인프라 구축까지 진행했다.

## 마이크로서비스 아키텍처

인증, 감정일기, 심리상담 및 분석 기능을 독립적인 Spring Boot 서비스로 분리했다. NGINX Ingress와 Spring Cloud Gateway를 통해 외부 요청을 전달하고, WebFlux 기반의 Gateway에서 요청 라우팅과 인증 정보 처리를 담당하도록 구성했다.

Spring Security와 OAuth 2.0을 기반으로 카카오, 네이버, 구글 소셜 로그인을 구현했으며, JWT를 활용한 인증과 서비스 간 권한 제어를 적용했다. 각 서비스의 데이터는 MySQL과 Spring Data JPA를 통해 관리하고 Flyway를 이용해 데이터베이스 스키마 변경을 관리했다.

## Kubernetes 기반 개발 환경 및 배포

개발 환경은 Minikube로 구성하고, 운영 환경은 여러 노드로 이루어진 Kubernetes 클러스터에 배포했다. Spring Profiles와 Kustomize의 Base/Overlay 구조를 활용해 개발 환경과 운영 환경의 설정을 분리했으며, ConfigMap과 Secret을 통해 애플리케이션 설정 및 민감한 정보를 관리했다.

서비스별 GitHub 저장소에서 버전 태그를 기반으로 GitHub Actions를 실행하고, Gradle 및 Docker Buildx를 이용한 이미지 빌드와 Docker Hub 업로드를 자동화했다. Gateway의 컨테이너 이미지에는 jdeps와 jlink를 활용해 필요한 Java 모듈만 포함하는 경량 런타임을 구성했다.

## 장애 대응 및 모니터링

분산 서비스의 장애가 다른 서비스로 전파되는 것을 줄이기 위해 Spring Cloud Circuit Breaker와 Resilience4j를 적용했다. Gateway에서 요청 재시도와 응답 시간 제한을 설정하고, Spring Boot Actuator 및 Kubernetes Liveness/Readiness Probe를 통해 서비스 상태를 확인할 수 있도록 구성했다.

Helm을 이용해 관측 시스템을 배포했다. Promtail과 Loki로 로그를 수집하고, Micrometer와 Prometheus로 메트릭을 수집했으며, OpenTelemetry와 Tempo를 활용한 분산 추적 환경을 구성했다. Grafana에서 JVM, Gateway, 서킷 브레이커 등 서비스 운영 지표를 확인할 수 있도록 대시보드를 구축했다.

## 모바일 앱 출시

Vue, Ionic, Capacitor를 이용해 Android와 iOS에서 사용할 수 있는 하이브리드 앱을 개발했다. 운영 도메인과 인증기관에서 발급받은 TLS 인증서를 적용하고, Google Play와 App Store에 앱을 출시했다.

*상단 아키텍처는 주요 기술 구성을 나타낸 개념도다. 실제 노드 수와 Pod 배치는 예시이며, 저장소에서 확인되는 GitHub Actions 자동 배포는 Docker Compose 기반이다. Kubernetes 애플리케이션 배포는 Kustomize, 관측 시스템 배포는 Helm으로 별도 구성되어 있다.*
