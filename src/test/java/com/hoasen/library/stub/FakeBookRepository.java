package com.hoasen.library.stub;

import com.hoasen.library.model.Book;
import com.hoasen.library.repository.BookRepository;

import java.util.HashMap;
import java.util.Map;

/**
 * Stub - thay cho repository that.
 * Khong dung database, giu sach trong Map cho nhanh.
 */
public class FakeBookRepository implements BookRepository {

    private Map<String, Book> kho = new HashMap<>();

    public FakeBookRepository() {
    }

    public void them(Book b) {
        kho.put(b.getMaSach(), b);
    }

    @Override
    public Book timTheoMa(String maSach) {
        return kho.get(maSach);
    }

    @Override
    public void luu(Book b) {
        kho.put(b.getMaSach(), b);
    }
}
