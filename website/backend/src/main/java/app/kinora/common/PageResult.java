package app.kinora.common;

import java.util.List;

/** One page of results plus the numbers the pagination control needs. */
public record PageResult<T>(List<T> items, int page, int size, long total, int totalPages) {

    public static <T> PageResult<T> of(List<T> items, PageRequest request, long total) {
        int pages = (int) Math.max(1, Math.ceil(total / (double) request.size()));
        return new PageResult<>(items, request.page(), request.size(), total, pages);
    }
}
