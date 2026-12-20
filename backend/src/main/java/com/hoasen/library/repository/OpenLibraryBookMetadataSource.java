package com.hoasen.library.repository;

import com.fasterxml.jackson.databind.JsonNode;
import com.hoasen.library.application.BookMetadata;
import com.hoasen.library.application.port.BookMetadataSource;
import com.hoasen.library.model.Book;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.springframework.stereotype.Repository;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Open Library adapter. A source outage never prevents local borrowing or catalogue browsing. */
@Repository
public class OpenLibraryBookMetadataSource implements BookMetadataSource {

  private static final String WORK_PATH = "/works/";
  private static final String WORK_URL = "https://openlibrary.org/works/";
  private static final int SUBJECT_LIMIT = 8;

  private final RestClient client = RestClient.create("https://openlibrary.org");
  private final ConcurrentMap<String, BookMetadata> cache = new ConcurrentHashMap<>();

  @Override
  public BookMetadata findFor(Book book) {
    String workKey = book.getOpenLibraryWorkKey();
    if (workKey == null || workKey.isBlank()) {
      workKey = resolveWorkKey(book.getIsbn());
    }
    if (workKey == null || workKey.isBlank()) {
      return BookMetadata.unavailable();
    }
    String normalizedKey = workKey.replace("/works/", "").replace("/", "");
    return cache.computeIfAbsent(normalizedKey, this::fetchWork);
  }

  private String resolveWorkKey(String isbn) {
    if (isbn == null || isbn.isBlank()) {
      return null;
    }
    try {
      JsonNode response =
          client
              .get()
              .uri(
                  uriBuilder ->
                      uriBuilder
                          .path("/search.json")
                          .queryParam("isbn", isbn)
                          .queryParam("limit", 1)
                          .queryParam("fields", "key")
                          .build())
              .retrieve()
              .body(JsonNode.class);
      JsonNode key = response == null ? null : response.path("docs").path(0).path("key");
      return key == null || key.isMissingNode() ? null : key.asText(null);
    } catch (RestClientException exception) {
      return null;
    }
  }

  private BookMetadata fetchWork(String workKey) {
    try {
      JsonNode work =
          client.get().uri(WORK_PATH + workKey + ".json").retrieve().body(JsonNode.class);
      if (work == null) {
        return BookMetadata.unavailable();
      }
      return new BookMetadata(
          description(work.path("description")),
          subjects(work.path("subjects")),
          WORK_URL + workKey);
    } catch (RestClientException exception) {
      return BookMetadata.unavailable();
    }
  }

  private String description(JsonNode node) {
    if (node == null || node.isMissingNode() || node.isNull()) {
      return null;
    }
    String value = node.isTextual() ? node.asText() : node.path("value").asText(null);
    return value == null || value.isBlank() ? null : value;
  }

  private List<String> subjects(JsonNode node) {
    if (!node.isArray()) {
      return List.of();
    }
    List<String> result = new ArrayList<>();
    for (JsonNode subject : node) {
      if (subject.isTextual() && !subject.asText().isBlank()) {
        result.add(subject.asText());
      }
      if (result.size() == SUBJECT_LIMIT) {
        break;
      }
    }
    return result;
  }
}
