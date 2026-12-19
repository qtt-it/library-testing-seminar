package com.hoasen.library.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Trang tai lieu API o /swagger-ui.html, ban JSON o /v3/api-docs.
 *
 * Tai lieu duoc sinh tu chinh cac controller, nen no khong the lech voi ma
 * nguon. Day cung la cho nguoi kiem thu doc truoc khi viet test, va la cho
 * thu nhanh mot endpoint ma khong can Postman.
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI libraryOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("API He thong muon tra sach")
                        .version("1.0")
                        .description("""
                                API cua he thong muon tra sach Thu vien Hoa Sen.

                                ## Quy tac nghiep vu

                                | Ma | Noi dung |
                                |----|----------|
                                | BR-01 | Tuan dau tre 5.000d mot ngay |
                                | BR-02 | Tu ngay thu 8 len 10.000d mot ngay |
                                | BR-03 | Phi tre toi da 150.000d |
                                | BR-04 | Giang vien duoc giam mot nua phi tre |
                                | BR-05 | Qua 30 ngay tinh mat sach, 200.000d |
                                | BR-06 | Sinh vien muon toi da 3 quyen, con lai 10 quyen |
                                | BR-07 | No qua 50.000d thi tam dung cho muon |
                                | BR-08 | Gia han toi da 2 lan |
                                | BR-09 | Sach co nguoi dat truoc thi khong gia han |
                                | BR-10 | Phieu qua han phai tra truoc, khong gia han |

                                ## Luu y

                                BR-04 hien dang sai: xem phieu loi trong Jira.
                                Goi `/api/fees/late` voi mot giang vien se thay
                                phi khong duoc giam.

                                ## Tai khoan thu

                                Mat khau tat ca la `123456`. SV001 binh thuong,
                                SV002 da muon du 3 quyen, SV003 no 60.000d,
                                GV001 giang vien, SV009 bi khoa.
                                """)
                        .contact(new Contact()
                                .name("Thu vien Dai hoc Hoa Sen")
                                .url("https://www.hoasen.edu.vn"))
                        .license(new License()
                                .name("Dung cho mon hoc Kiem thu phan mem")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("May ca nhan"),
                        new Server().url("http://localhost:8081").description("May ca nhan, cong thay the")));
    }
}
