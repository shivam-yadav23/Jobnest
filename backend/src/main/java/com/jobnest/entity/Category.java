package com.jobnest.entity;

import jakarta.persistence.Entity;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

@Entity
@Immutable
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Category extends Lookup {

    public Category(String code, String nameEn, String nameHi, int sortOrder) {
        super(code, nameEn, nameHi, sortOrder);
    }
}
