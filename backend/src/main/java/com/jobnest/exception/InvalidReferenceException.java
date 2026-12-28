package com.jobnest.exception;

public class InvalidReferenceException extends RuntimeException {

    public InvalidReferenceException(String field, String code) {
        super("Unknown " + field + ": " + code);
    }
}
