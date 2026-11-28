# API para o Render: mesma imagem usada no docker-compose entregue pelo professor.
FROM easypi/json-server
COPY data/db.json /data/db.json
EXPOSE 3000
CMD ["/data/db.json", "--host", "0.0.0.0", "--port", "3000"]
