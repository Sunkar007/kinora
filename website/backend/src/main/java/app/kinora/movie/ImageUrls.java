package app.kinora.movie;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Builds TMDb image CDN URLs from the paths stored in movie_image / person_image. */
@Component
public class ImageUrls {

    private final String base;

    public ImageUrls(@Value("${kinora.image-base-url}") String base) {
        this.base = base;
    }

    public String poster(String path) {
        return url("w500", path);
    }

    public String backdrop(String path) {
        return url("w1280", path);
    }

    public String profile(String path) {
        return url("w185", path);
    }

    private String url(String size, String path) {
        return path == null || path.isBlank() ? null : base + "/" + size + path;
    }
}
