package app.kinora.user;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final SecurityContextRepository contextRepository;

    public AuthController(UserRepository users, PasswordEncoder encoder, AuthenticationManager authManager,
                          SecurityContextRepository contextRepository) {
        this.users = users;
        this.encoder = encoder;
        this.authManager = authManager;
        this.contextRepository = contextRepository;
    }

    public record RegisterRequest(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 2, max = 40) String displayName,
            @NotBlank @Size(min = 8, max = 128, message = "Use at least 8 characters.") String password) {
    }

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest body,
                                      HttpServletRequest req, HttpServletResponse res) {
        String email = body.email().trim().toLowerCase(Locale.ROOT);
        if (users.emailExists(email)) {
            ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                    "An account with this email already exists.");
            pd.setProperty("fields", Map.of("email", "This email is already registered."));
            return ResponseEntity.status(HttpStatus.CONFLICT).body(pd);
        }
        users.create(email, body.displayName().trim(), encoder.encode(body.password()));
        return ResponseEntity.status(HttpStatus.CREATED).body(signIn(email, body.password(), req, res));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest body,
                                   HttpServletRequest req, HttpServletResponse res) {
        try {
            return ResponseEntity.ok(signIn(body.email().trim().toLowerCase(Locale.ROOT), body.password(), req, res));
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ProblemDetail.forStatusAndDetail(
                    HttpStatus.UNAUTHORIZED, "That email and password don't match an account."));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<KinoraUser.Me> me(@AuthenticationPrincipal KinoraUser user) {
        return user == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(user.toMe());
    }

    private KinoraUser.Me signIn(String email, String password, HttpServletRequest req, HttpServletResponse res) {
        Authentication auth = authManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(email, password));
        // Session fixation protection: an existing (anonymous) session gets a new id;
        // when there is none yet, saveContext below creates a fresh one.
        if (req.getSession(false) != null) req.changeSessionId();
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contextRepository.saveContext(context, req, res);
        return ((KinoraUser) auth.getPrincipal()).toMe();
    }
}
