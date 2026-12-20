#!/usr/bin/env bash
#
# Chay backend va frontend trong terminal, ha tang trong Docker.
#
# Cach lam viec hang ngay: Postgres va Selenium Grid cu de trong Docker,
# con hai phan minh dang sua thi chay thang tren may. Sua ma la thay ngay,
# khong phai dung lai anh Docker.
#
#   ./dev.sh infra     dung Postgres va Selenium Grid
#   ./dev.sh api       chay backend o cong 8080
#   ./dev.sh web       chay frontend o cong 3200
#
# Cong 3000 tren may nay da co ung dung khac giu, nen frontend chay o 3200.
# Doi bang bien WEB_DEV_PORT neu can.
#   ./dev.sh stack     dung ca he thong trong Docker, de quay video hoac chay e2e
#   ./dev.sh down      tat het
#
# Chay `api` va `web` o hai cua so terminal khac nhau.

set -euo pipefail
cd "$(dirname "$0")"

case "${1:-}" in

  infra)
    docker compose up -d
    echo
    echo "Postgres      localhost:5433"
    echo "Selenium Grid http://localhost:4444"
    ;;

  api)
    # JaCoCo 0.8.12 chua doc duoc bytecode Java 24 tro len, nen ep Java 17
    export JAVA_HOME=$(/usr/libexec/java_home -v 17)
    export DB_URL=jdbc:postgresql://localhost:5433/library
    export DB_USER=library
    export DB_PASSWORD=library
    echo "API    http://localhost:8080"
    echo "Swagger http://localhost:8080/swagger-ui.html"
    echo
    cd backend && mvn spring-boot:run
    ;;

  web)
    # Khong dung 3000: may nay da co thu khac nghe o do, va no tra ve
    # "Cannot GET /" khien trang trong nhu bi hong.
    port="${WEB_DEV_PORT:-3200}"
    echo "Web http://localhost:$port"
    echo
    cd frontend && npm run dev -- --port "$port"
    ;;

  stack)
    docker compose --profile app up -d --build
    echo
    echo "Web     http://localhost:${WEB_PORT:-3001}"
    echo "API     http://localhost:${API_PORT:-8081}"
    echo "Swagger http://localhost:${API_PORT:-8081}/swagger-ui.html"
    echo "Grid    http://localhost:4444"
    ;;

  down)
    docker compose --profile app down
    ;;

  *)
    sed -n '3,20p' "$0" | sed 's/^# \{0,1\}//'
    exit 1
    ;;
esac
