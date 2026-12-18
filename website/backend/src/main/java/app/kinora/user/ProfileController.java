package app.kinora.user;

import app.kinora.user.ProfileRepository.ForYou;
import app.kinora.user.ProfileRepository.Stats;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The viewer's profile numbers and personal suggestions. Signed-in only (/api/me/**). */
@RestController
@RequestMapping("/api/me")
public class ProfileController {

    private final ProfileRepository profile;

    public ProfileController(ProfileRepository profile) {
        this.profile = profile;
    }

    @GetMapping("/stats")
    public Stats stats(@AuthenticationPrincipal KinoraUser user) {
        return profile.stats(user.id());
    }

    @GetMapping("/for-you")
    public ForYou forYou(@AuthenticationPrincipal KinoraUser user, @RequestParam(defaultValue = "24") int limit) {
        return profile.forYou(user.id(), Math.clamp(limit, 1, 48));
    }
}
