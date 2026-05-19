package com.project.learnapi.Exception;
// signal
public class DuplicateResourceException extends RuntimeException {

    public DuplicateResourceException(String message){
        super(message);
    }
}

