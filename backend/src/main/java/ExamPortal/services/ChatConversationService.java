package ExamPortal.services;

import ExamPortal.chat.ChatMessage;
import ExamPortal.chat.ChatMessageStatus;
import ExamPortal.entities.ChatConversationMessage;
import ExamPortal.repositories.ChatConversationMessageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatConversationService {

    private final ChatConversationMessageRepository chatConversationMessageRepository;

    public ChatConversationService(ChatConversationMessageRepository chatConversationMessageRepository) {
        this.chatConversationMessageRepository = chatConversationMessageRepository;
    }

    @Transactional
    public ChatMessage save(ChatMessage message) {
        ChatConversationMessage savedMessage = this.chatConversationMessageRepository.save(toEntity(message));
        return toDto(savedMessage);
    }

    @Transactional(readOnly = true)
    public List<ChatMessage> getThreadMessages(Integer teacherId, Integer studentId) {
        if (teacherId == null || studentId == null) {
            return List.of();
        }

        return this.chatConversationMessageRepository.findByTeacherIdAndStudentIdOrderByTimestampAsc(teacherId, studentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ChatMessage updateStatus(String messageId, ChatMessageStatus nextStatus) {
        if (messageId == null || messageId.isBlank() || nextStatus == null) {
            return null;
        }

        ChatConversationMessage existingMessage = this.chatConversationMessageRepository.findById(messageId).orElse(null);
        if (existingMessage == null || existingMessage.getStatus() == null) {
            return existingMessage == null ? null : toDto(existingMessage);
        }

        ChatMessageStatus currentStatus = ChatMessageStatus.valueOf(existingMessage.getStatus());
        if (nextStatus.ordinal() <= currentStatus.ordinal()) {
            return toDto(existingMessage);
        }

        existingMessage.setStatus(nextStatus.name());
        return toDto(this.chatConversationMessageRepository.save(existingMessage));
    }

    @Transactional(readOnly = true)
    public ChatMessage getMessage(String messageId) {
        return this.chatConversationMessageRepository.findById(messageId)
                .map(this::toDto)
                .orElse(null);
    }

    private ChatConversationMessage toEntity(ChatMessage message) {
        ChatConversationMessage entity = new ChatConversationMessage();
        entity.setMessageId(message.getMessageId());
        entity.setSenderId(message.getSenderId());
        entity.setReceiverId(message.getReceiverId());
        entity.setTeacherId(message.getTeacherId());
        entity.setStudentId(message.getStudentId());
        entity.setSenderRole(message.getSenderRole());
        entity.setMessageContent(message.getMessageContent());
        entity.setTimestamp(message.getTimestamp());
        entity.setStatus(message.getStatus());
        return entity;
    }

    private ChatMessage toDto(ChatConversationMessage entity) {
        ChatMessage message = new ChatMessage();
        message.setMessageId(entity.getMessageId());
        message.setSenderId(entity.getSenderId());
        message.setReceiverId(entity.getReceiverId());
        message.setTeacherId(entity.getTeacherId());
        message.setStudentId(entity.getStudentId());
        message.setSenderRole(entity.getSenderRole());
        message.setMessageContent(entity.getMessageContent());
        message.setTimestamp(entity.getTimestamp());
        message.setStatus(entity.getStatus());
        message.setEventType("MESSAGE");
        return message;
    }
}
