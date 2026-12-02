package org.rishi.springwithmongodb.repo;

import org.rishi.springwithmongodb.model.Post;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface PostRepo extends MongoRepository<Post, String> {
}
