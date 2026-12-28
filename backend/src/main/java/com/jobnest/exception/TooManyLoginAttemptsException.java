package com.jobnest.exception;

public class TooManyLoginAttemptsException extends RuntimeException {

    public TooManyLoginAttemptsException() {
        super("Too many failed logins. Please try again in 15 minutes.");
    }
}
