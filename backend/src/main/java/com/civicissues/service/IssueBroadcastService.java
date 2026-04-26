package com.civicissues.service;

import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class IssueBroadcastService {
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter createEmitter() {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        return emitter;
    }

    public void broadcastUpdate(@NonNull Object update) {
        update = Objects.requireNonNull(update, "Update object must not be null");
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name("issue-update").data(update));
            } catch (IOException e) {
                emitters.remove(emitter);
            }
        }
    }
}
