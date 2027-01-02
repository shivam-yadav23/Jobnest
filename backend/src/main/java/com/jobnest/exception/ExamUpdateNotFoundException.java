package com.jobnest.exception;

public class ExamUpdateNotFoundException extends RuntimeException {

    public ExamUpdateNotFoundException() {
        super("This update was not found.");
    }
}
