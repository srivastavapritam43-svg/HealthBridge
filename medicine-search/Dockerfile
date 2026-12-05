
FROM eclipse-temurin:17-jdk

WORKDIR /app

# Lucene library
COPY lib/lucene-core-9.12.1.jar /app/lib/lucene-core-9.12.1.jar

# Java source files
COPY src/ /app/src/

# Compile Java files inside Docker
RUN mkdir -p /app/out && javac -cp /app/lib/lucene-core-9.12.1.jar -d /app/out /app/src/*.java

# Medicine and generic indexes
COPY data/ /app/data/

EXPOSE 8081

# Start Medicine API
CMD ["sh", "-c", "java -cp /app/out:/app/lib/lucene-core-9.12.1.jar MedicineApiServer /app/data/medicine /app/data/generic"]
