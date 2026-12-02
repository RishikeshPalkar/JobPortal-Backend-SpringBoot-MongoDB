package org.rishi.springwithmongodb;

import org.rishi.springwithmongodb.model.Post;
import org.rishi.springwithmongodb.repo.PostRepo;
import org.rishi.springwithmongodb.repo.searchRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
public class PostController
{
        @Autowired
        PostRepo postRepo;

        @Autowired
        searchRepo searchrepo;

       @GetMapping("/allPosts")
       @CrossOrigin
       public List<Post> getAllPosts() {
           // Implementation for fetching all posts
           return postRepo.findAll();
       }

       @PostMapping("/addPost")
       @CrossOrigin
       public String addPost(@RequestBody Post post) {
           // Implementation for adding a new post
           postRepo.save(post);
           return "Post added successfully!";

       }

       @GetMapping("/posts/{text}")
       @CrossOrigin
       public List<Post> search(@PathVariable String text) {
           // Implementation for searching posts
           return searchrepo.findByText(text);
       }
}
