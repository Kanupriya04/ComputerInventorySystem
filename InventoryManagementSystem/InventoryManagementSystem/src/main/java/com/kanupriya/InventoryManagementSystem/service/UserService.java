package com.kanupriya.InventoryManagementSystem.service;

import com.kanupriya.InventoryManagementSystem.dto.LoginRequest;
import com.kanupriya.InventoryManagementSystem.dto.RegistorRequest;
import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.dto.UserDTO;
import com.kanupriya.InventoryManagementSystem.entity.User;

public interface UserService {

    Response registerUser(RegistorRequest registorRequest);

    Response loginUser(LoginRequest loginRequest);

    Response getAllUsers();

    User getCurrentLoggedInUser();

    Response updateUser(Long id, UserDTO userDTO);

    Response deleteUser(Long id);

    Response getUserTransactions(Long id);

}
