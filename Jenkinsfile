// Owner: Member 10
// CloudDB Sentinel | S.P. Apparels Ltd. — Production Jenkins Declarative CI/CD Pipeline

pipeline {
    agent any

    options {
        timestamps()
        timeout(time: 25, unit: 'MINUTES')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        APP_NAME        = 'clouddb-sentinel'
        ORG_NAME        = 'S.P. Apparels Ltd.'
        DOCKER_REGISTRY = credentials('sp-apparel-docker-registry')
        IMAGE_TAG       = "${env.BUILD_NUMBER}-${env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'local'}"
        BACKEND_IMAGE   = "${DOCKER_REGISTRY}/${APP_NAME}-backend:${IMAGE_TAG}"
        FRONTEND_IMAGE  = "${DOCKER_REGISTRY}/${APP_NAME}-frontend:${IMAGE_TAG}"
        DATABASE_URL    = 'sqlite:///:memory:'
        JWT_SECRET      = 'jenkins-ci-ephemeral-secret'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                sh 'git log -n 3 --oneline'
            }
        }

        stage('Quality, Unit Tests & Schema Validation') {
            parallel {
                stage('Backend Pytest & Syntax') {
                    steps {
                        dir('backend') {
                            sh '''
                                python3 -m venv .venv
                                . .venv/bin/activate
                                pip install --upgrade pip
                                pip install -r requirements.txt
                                python -m compileall -q app
                                PYTHONPATH=. python -m pytest tests/test_audit_logs.py tests/test_backups.py tests/test_recovery_tests.py tests/test_admin.py -v --junitxml=junit-backend.xml
                            '''
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'backend/junit-backend.xml'
                        }
                    }
                }

                stage('Frontend Build & Vitest') {
                    steps {
                        dir('frontend') {
                            sh '''
                                npm ci || npm install
                                npx vitest run src/tests/audit-backup.test.jsx
                                npm run build
                            '''
                        }
                    }
                }

                stage('Database SQL & Scripts Validation') {
                    steps {
                        sh '''
                            bash -n database/adbms/backup_recovery/backup_database.sh
                            bash -n database/adbms/backup_recovery/restore_database.sh
                            bash -n scripts/start.sh
                            bash -n scripts/stop.sh
                            bash -n scripts/health_check.sh
                            test -s database/modules/auditing/01_create_audit_logs_table.sql
                            test -s database/modules/auditing/02_create_backup_records_table.sql
                            test -s database/modules/auditing/03_create_recovery_tests_table.sql
                            test -s database/modules/auditing/04_audit_constraints.sql
                        '''
                    }
                }
            }
        }

        stage('Docker Build & Compose Config Check') {
            steps {
                sh '''
                    docker compose -f docker-compose.yml -f docker-compose.prod.yml config --quiet
                    docker build -t "${BACKEND_IMAGE}" ./backend
                    docker build -t "${FRONTEND_IMAGE}" ./frontend
                '''
            }
        }

        stage('Pre-Deployment Backup & Deploy') {
            when {
                anyOf {
                    branch 'main'
                    branch 'develop'
                }
            }
            steps {
                sh '''
                    echo "Deploying ${ORG_NAME} CloudDB Sentinel build ${IMAGE_TAG}..."
                    docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
                    bash scripts/health_check.sh
                '''
            }
        }
    }

    post {
        success {
            echo "Pipeline SUCCEEDED for S.P. Apparel CloudDB Sentinel (${IMAGE_TAG})."
        }
        failure {
            echo "Pipeline FAILED for S.P. Apparel CloudDB Sentinel (${IMAGE_TAG}). Check logs and rollback if needed."
        }
        always {
            cleanWs(cleanWhenNotBuilt: false, deleteDirs: true, disableDeferredWipeout: true, notFailBuild: true)
        }
    }
}
