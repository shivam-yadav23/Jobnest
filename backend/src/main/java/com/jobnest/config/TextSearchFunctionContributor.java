package com.jobnest.config;

import org.hibernate.boot.model.FunctionContributions;
import org.hibernate.boot.model.FunctionContributor;
import org.hibernate.type.StandardBasicTypes;

public class TextSearchFunctionContributor implements FunctionContributor {

    public static final String MATCHES_TEXT = "matches_text";

    @Override
    public void contributeFunctions(FunctionContributions contributions) {
        contributions.getFunctionRegistry().registerPattern(
                MATCHES_TEXT,
                "(?1 @@ to_tsquery('simple', ?2))",
                contributions.getTypeConfiguration().getBasicTypeRegistry().resolve(StandardBasicTypes.BOOLEAN));
    }
}
