Como usar

Salve os dois arquivos na mesma pasta.

Ajuste variáveis (senhas, nomes, sua imagem do app) no deploy.sh se quiser.

Execute:

chmod +x deploy.sh
./deploy.sh


No seu Spring Boot, mantenha:

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.SQLServerDialect
spring.jpa.hibernate.ddl-auto=none
# GenerationType.SEQUENCE já funciona com as sequences app.cliente_id_seq e app.produto_id_produtos_seq

Quer que eu gere também uma versão PowerShell (.ps1) equivalente do deploy.sh? Se sim, já te mando pronta.
