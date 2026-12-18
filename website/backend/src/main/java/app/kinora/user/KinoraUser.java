package app.kinora.user;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/** The signed-in user as Spring Security sees it. */
public record KinoraUser(long id, String email, String displayName, String passwordHash) implements UserDetails {

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_USER"));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    public Me toMe() {
        return new Me(id, email, displayName);
    }

    /** What the frontend is told about the current user (never the hash). */
    public record Me(long id, String email, String displayName) {
    }
}
