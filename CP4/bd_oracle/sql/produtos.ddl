-- Gerado por Oracle SQL Developer Data Modeler 23.1.0.087.0806
--   em:        2025-06-14 06:40:25 BRT
--   site:      Oracle Database 21c
--   tipo:      Oracle Database 21c



-- predefined type, no DDL - MDSYS.SDO_GEOMETRY

-- predefined type, no DDL - XMLTYPE

CREATE TABLE clientes (
    id     NUMBER NOT NULL,
    nome   VARCHAR2(150) NOT NULL,
    imagem BLOB NOT NULL
);

ALTER TABLE clientes ADD CONSTRAINT clientes_pk PRIMARY KEY ( id );

CREATE TABLE clientes_produtos (
    clientes_id          NUMBER NOT NULL,
    produtos_id_produtos NUMBER NOT NULL
);

ALTER TABLE clientes_produtos ADD CONSTRAINT clientes_produtos_pk PRIMARY KEY ( clientes_id,
                                                                                produtos_id_produtos );

CREATE TABLE produtos (
    id_produtos NUMBER NOT NULL,
    nome        VARCHAR2(100) NOT NULL,
    tipo        VARCHAR2(100) NOT NULL,
    imagem      BLOB NOT NULL
);

ALTER TABLE produtos ADD CONSTRAINT produtos_pk PRIMARY KEY ( id_produtos );

ALTER TABLE clientes_produtos
    ADD CONSTRAINT clientes_produtos_clientes_fk FOREIGN KEY ( clientes_id )
        REFERENCES clientes ( id );

ALTER TABLE clientes_produtos
    ADD CONSTRAINT clientes_produtos_produtos_fk FOREIGN KEY ( produtos_id_produtos )
        REFERENCES produtos ( id_produtos );

CREATE SEQUENCE clientes_id_seq START WITH 1 NOCACHE ORDER;

CREATE OR REPLACE TRIGGER clientes_id_trg BEFORE
    INSERT ON clientes
    FOR EACH ROW
    WHEN ( new.id IS NULL )
BEGIN
    :new.id := clientes_id_seq.nextval;
END;
/

CREATE SEQUENCE produtos_id_produtos_seq START WITH 1 NOCACHE ORDER;

CREATE OR REPLACE TRIGGER produtos_id_produtos_trg BEFORE
    INSERT ON produtos
    FOR EACH ROW
    WHEN ( new.id_produtos IS NULL )
BEGIN
    :new.id_produtos := produtos_id_produtos_seq.nextval;
END;
/



-- Relatório do Resumo do Oracle SQL Developer Data Modeler: 
-- 
-- CREATE TABLE                             3
-- CREATE INDEX                             0
-- ALTER TABLE                              5
-- CREATE VIEW                              0
-- ALTER VIEW                               0
-- CREATE PACKAGE                           0
-- CREATE PACKAGE BODY                      0
-- CREATE PROCEDURE                         0
-- CREATE FUNCTION                          0
-- CREATE TRIGGER                           2
-- ALTER TRIGGER                            0
-- CREATE COLLECTION TYPE                   0
-- CREATE STRUCTURED TYPE                   0
-- CREATE STRUCTURED TYPE BODY              0
-- CREATE CLUSTER                           0
-- CREATE CONTEXT                           0
-- CREATE DATABASE                          0
-- CREATE DIMENSION                         0
-- CREATE DIRECTORY                         0
-- CREATE DISK GROUP                        0
-- CREATE ROLE                              0
-- CREATE ROLLBACK SEGMENT                  0
-- CREATE SEQUENCE                          2
-- CREATE MATERIALIZED VIEW                 0
-- CREATE MATERIALIZED VIEW LOG             0
-- CREATE SYNONYM                           0
-- CREATE TABLESPACE                        0
-- CREATE USER                              0
-- 
-- DROP TABLESPACE                          0
-- DROP DATABASE                            0
-- 
-- REDACTION POLICY                         0
-- 
-- ORDS DROP SCHEMA                         0
-- ORDS ENABLE SCHEMA                       0
-- ORDS ENABLE OBJECT                       0
-- 
-- ERRORS                                   0
-- WARNINGS                                 0
