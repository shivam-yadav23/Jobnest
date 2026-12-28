package com.jobnest.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Id;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@MappedSuperclass
public abstract class Lookup {

    @Id
    private String code;

    private String nameEn;

    private String nameHi;

    @Column(nullable = false)
    @JdbcTypeCode(SqlTypes.SMALLINT)
    private int sortOrder;

    protected Lookup() {
    }

    protected Lookup(String code, String nameEn, String nameHi, int sortOrder) {
        this.code = code;
        this.nameEn = nameEn;
        this.nameHi = nameHi;
        this.sortOrder = sortOrder;
    }
}
