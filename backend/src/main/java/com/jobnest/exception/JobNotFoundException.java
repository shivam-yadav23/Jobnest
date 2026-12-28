package com.jobnest.exception;

public class JobNotFoundException extends RuntimeException {

    public JobNotFoundException() {
        super("This job was not found.");
    }
}
