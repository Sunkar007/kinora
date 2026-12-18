package app.kinora.common;

/** 1-based page number and page size, clamped to safe bounds. */
public record PageRequest(int page, int size) {

    public static final int MAX_SIZE = 60;

    public PageRequest {
        page = Math.max(1, page);
        size = Math.min(MAX_SIZE, Math.max(1, size));
    }

    public static PageRequest of(Integer page, Integer size, int defaultSize) {
        return new PageRequest(page == null ? 1 : page, size == null ? defaultSize : size);
    }

    public int offset() {
        return (page - 1) * size;
    }
}
