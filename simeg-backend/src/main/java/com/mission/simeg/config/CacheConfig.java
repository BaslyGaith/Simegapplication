package com.mission.simeg.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

@Configuration
@EnableCaching
public class CacheConfig implements org.springframework.cache.annotation.CachingConfigurer {

        @Bean
        public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
                RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
                                .entryTtl(Duration.ofHours(1)) // Cache data for 1 hour
                                .disableCachingNullValues()
                                .serializeKeysWith(
                                                RedisSerializationContext.SerializationPair
                                                                .fromSerializer(new StringRedisSerializer()))
                                .serializeValuesWith(RedisSerializationContext.SerializationPair
                                                .fromSerializer(new GenericJackson2JsonRedisSerializer()));

                return RedisCacheManager.builder(connectionFactory)
                                .cacheDefaults(config)
                                .build();
        }

        @Override
        public org.springframework.cache.interceptor.CacheErrorHandler errorHandler() {
                return new org.springframework.cache.interceptor.CacheErrorHandler() {
                        @Override
                        public void handleCacheGetError(RuntimeException exception,
                                        org.springframework.cache.Cache cache, Object key) {
                                System.err.println("Redis Down - Fetching from DB: " + exception.getMessage());
                        }

                        @Override
                        public void handleCachePutError(RuntimeException exception,
                                        org.springframework.cache.Cache cache, Object key,
                                        Object value) {
                                System.err.println("Redis Down - Data not cached: " + exception.getMessage());
                        }

                        @Override
                        public void handleCacheEvictError(RuntimeException exception,
                                        org.springframework.cache.Cache cache,
                                        Object key) {
                                System.err.println("Redis Down - Cache eviction skipped: " + exception.getMessage());
                        }

                        @Override
                        public void handleCacheClearError(RuntimeException exception,
                                        org.springframework.cache.Cache cache) {
                                System.err.println("Redis Down - Cache clear skipped: " + exception.getMessage());
                        }
                };
        }
}
