# --- build ---
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY backend/pom.xml backend/pom.xml
COPY libs/i18n libs/i18n
WORKDIR /app/backend
RUN mvn -B dependency:go-offline
COPY backend/src ./src
RUN mvn -B package -DskipTests

# --- chay ---
# Khong dung ban -alpine: no chi xuat ban amd64, may Apple Silicon se bao
# "no matching manifest for linux/arm64". Ban nay nang hon chung 60MB nhung
# chay duoc tren ca hai kien truc.
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/backend/target/library-testing-1.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
