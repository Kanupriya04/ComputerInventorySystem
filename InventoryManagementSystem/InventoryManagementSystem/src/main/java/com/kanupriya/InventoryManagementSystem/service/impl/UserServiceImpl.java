package com.kanupriya.InventoryManagementSystem.service.impl;

import com.kanupriya.InventoryManagementSystem.dto.LoginRequest;
import com.kanupriya.InventoryManagementSystem.dto.RegistorRequest;
import com.kanupriya.InventoryManagementSystem.dto.Response;
import com.kanupriya.InventoryManagementSystem.dto.UserDTO;
import com.kanupriya.InventoryManagementSystem.entity.User;
import com.kanupriya.InventoryManagementSystem.enums.UserRole;
import com.kanupriya.InventoryManagementSystem.exceptions.InvalidCredentialException;
import com.kanupriya.InventoryManagementSystem.exceptions.NotFoundException;
import com.kanupriya.InventoryManagementSystem.repository.UserRepository;
import com.kanupriya.InventoryManagementSystem.security.JwtUtils;
import com.kanupriya.InventoryManagementSystem.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeToken;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ModelMapper modelMapper;
    private final JwtUtils jwtUtils;

    @Override
    public Response registerUser(RegistorRequest registorRequest) {
        UserRole role= UserRole.MANAGER;
        if(registorRequest.getRole()!=null)
        {
            role=registorRequest.getRole();
        }
        User userToSave= User.builder()
                .name(registorRequest.getName())
                .email(registorRequest.getEmail())
                .password(passwordEncoder.encode(registorRequest.getPassword()))
                .phoneNumber(registorRequest.getPhoneNumber())
                .role(role)
                .build();
        userRepository.save(userToSave);
        log.info("User registered with email: {}", registorRequest.getEmail());
        return Response.builder()
                .status(200)
                .message("User registered successfully")
                .build();
    }

    @Override
    public Response loginUser(LoginRequest loginRequest) {

        User user = userRepository.findByEmail(loginRequest.getEmail())
                .orElseThrow(()->new NotFoundException("Email not found"));

        if(!passwordEncoder.matches(loginRequest.getPassword(),user.getPassword())){
            throw new InvalidCredentialException("Password does not match");
        }
        String token = jwtUtils.generateToken(user.getEmail());
        log.info("User logged in with email: {}", loginRequest.getEmail());
        return Response.builder()
                .status(200)
                .message("Login successful")
                .role(user.getRole())
                .token(token)
                .expirationTime("6 months")
                .build();
    }

    @Override
    public Response getAllUsers() {
        List<User> users = userRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));

        List<UserDTO> userDTOs = modelMapper.map(users,new TypeToken<List<UserDTO>>(){}.getType());

       userDTOs.forEach(userDTO -> userDTO.setTransaction(null));

        return Response.builder()
                .status(200)
                .message("Users fetched successfully")
                .users(userDTOs)
                .build();
    }

    @Override
    public User getCurrentLoggedInUser() {
        Authentication authentication= SecurityContextHolder.getContext().getAuthentication();
        String email= authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(()->new NotFoundException("User not found"));

        return user;
    }
    @Override
    public Response updateUser(Long id, UserDTO userDTO) {
        User existingUser = userRepository.findById(id)
                .orElseThrow(()->new NotFoundException("User not found "));
        if(userDTO.getName()!=null){
            existingUser.setName(userDTO.getName());}

        if(userDTO.getPhoneNumber()!=null){
            existingUser.setPhoneNumber(userDTO.getPhoneNumber());}

        if(userDTO.getRole()!=null){
            existingUser.setRole(userDTO.getRole());}

        if(userDTO.getEmail()!=null){
            existingUser.setEmail(userDTO.getEmail());}

        if(userDTO.getPassword()!=null && !userDTO.getPassword().isEmpty()){
            existingUser.setPassword(passwordEncoder.encode(userDTO.getPassword()));}

        userRepository.save(existingUser);



        return Response.builder()
                .status(200)
                .message("User updated successfully")
                .build();
    }

    @Override
    public Response deleteUser(Long id) {

        userRepository.findById(id)
                .orElseThrow(()->new NotFoundException("User not found "));
        userRepository.deleteById(id);

        return Response.builder()
                .status(200)
                .message("User deleted successfully")
                .build();
    }

    @Override
    public Response getUserTransactions(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(()->new NotFoundException("User not found "));

        UserDTO userDTO = modelMapper.map(user, UserDTO.class);
        userDTO.getTransaction().forEach(transactionDTO -> {transactionDTO.setUser(null);
            transactionDTO.setSupplier(null);
        });

        return Response.builder()
                .status(200)
                .message("User transactions fetched successfully")
                .user(userDTO)
                .build();
    }
}








