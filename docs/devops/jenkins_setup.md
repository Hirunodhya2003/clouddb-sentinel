<!-- Owner: Member 10 -->
# Jenkins CI/CD Setup Guide — S.P. Apparels Ltd.

## 1. Prerequisites
- Jenkins LTS with **Pipeline**, **Git**, **Docker Pipeline**, and **JUnit** plugins installed.
- Jenkins agent with Docker Engine, Python 3.12+, and Node.js 20+.

## 2. Credentials Configuration
Add a Secret Text credential in Jenkins (`Manage Jenkins -> Credentials`):
- **ID**: `sp-apparel-docker-registry`
- **Value**: Your container registry prefix (e.g. `ghcr.io/hirunodhya2003` or private Harbor URL).

## 3. Multibranch Pipeline Job
1. Create a **Multibranch Pipeline** named `sp-apparel-clouddb-sentinel`.
2. Point Branch Sources to `https://github.com/Hirunodhya2003/clouddb-sentinel.git`.
3. Set Build Configuration by `Jenkinsfile` (root path).
4. Configure GitHub webhook to `https://<jenkins-host>/github-webhook/` for automatic builds on every push and PR.
