package ExamPortal.services;

import ExamPortal.chat.ChatMessage;
import ExamPortal.chat.ChatMessageStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class ChatConversationService {

    private final Map<String, CopyOnWriteArrayList<ChatMessage>> threads = new ConcurrentHashMap<>();
    private final Map<String, ChatMessage> messagesById = new ConcurrentHashMap<>();

    public ChatMessage save(ChatMessage message) {
        String threadKey = getThreadKey(message.getTeacherId(), message.getStudentId());
        threads.computeIfAbsent(threadKey, key -> new CopyOnWriteArrayList<>()).add(message);
        messagesById.put(message.getMessageId(), message);
        return message;
    }

    public List<ChatMessage> getThreadMessages(Integer teacherId, Integer studentId) {
        if (teacherId == null || studentId == null) {
            return new ArrayList<>();
        }

        return new ArrayList<>(threads.getOrDefault(getThreadKey(teacherId, studentId), new CopyOnWriteArrayList<>()));
    }

    public ChatMessage updateStatus(String messageId, ChatMessageStatus nextStatus) {
        if (messageId == null || messageId.isBlank() || nextStatus == null) {
            return null;
        }

        ChatMessage existingMessage = messagesById.get(messageId);
        if (existingMessage == null || existingMessage.getStatus() == null) {
            return existingMessage;
        }

        ChatMessageStatus currentStatus = ChatMessageStatus.valueOf(existingMessage.getStatus());
        if (nextStatus.ordinal() <= currentStatus.ordinal()) {
            return existingMessage;
        }

        existingMessage.setStatus(nextStatus.name());
        return existingMessage;
    }

    public ChatMessage getMessage(String messageId) {
        return messagesById.get(messageId);
    }

    private String getThreadKey(Integer teacherId, Integer studentId) {
        return teacherId + ":" + studentId;
    }
}
