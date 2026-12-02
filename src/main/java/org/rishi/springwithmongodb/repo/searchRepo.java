package org.rishi.springwithmongodb.repo;

import org.rishi.springwithmongodb.model.Post;

import java.util.List;

public interface searchRepo {

    List<Post> findByText(String text);
}
