package com.kanupriya.InventoryManagementSystem.config;

import org.modelmapper.ModelMapper;
import org.modelmapper.config.Configuration.AccessLevel;
import org.modelmapper.convention.MatchingStrategies;
import org.modelmapper.internal.bytebuddy.asm.MemberSubstitution.Substitution.ForMethodInvocation.MethodResolver.Matching;
import org.modelmapper.spi.MatchingStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ModelMapperConfig {

//    ModelMapper का काम होता है एक object से दूसरे object में values copy करना (DTO ↔ Entity conversion).
    @Bean
    public ModelMapper modelMapper(){
        ModelMapper modelMapper = new ModelMapper();

// setFieldMatchingEnabled(true) → Directly fields को match करेगा (getter/setter के बिना भी).
//setFieldAccessLevel(AccessLevel.PRIVATE) → Private fields को भी access कर सकता है mapping के लिए।
// setMatchingStrategy(MatchingStrategies.STANDARD) → Matching strategy को "standard" पर set करता है, यानी normal/safe तरीके से fields match होंगे (exact नाम के हिसाब से).
        modelMapper.getConfiguration()
                .setFieldMatchingEnabled(true)
                .setFieldAccessLevel(AccessLevel.PRIVATE)
                .setMatchingStrategy(MatchingStrategies.STANDARD);

        return modelMapper;
    }
}
