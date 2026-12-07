package abarrotes.pos.service;

import abarrotes.pos.dto.request.LoginRequest;
import abarrotes.pos.dto.request.RegisterRequest;
import abarrotes.pos.dto.response.LoginResponse;

public interface IAuthService {
    LoginResponse login(LoginRequest request);
    LoginResponse   register(RegisterRequest request);
}
