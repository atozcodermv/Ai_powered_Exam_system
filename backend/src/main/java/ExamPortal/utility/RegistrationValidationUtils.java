package ExamPortal.utility;

import java.util.List;
import java.util.Locale;
import java.util.Set;

public final class RegistrationValidationUtils {

	public static final List<String> ALLOWED_EMAIL_DOMAINS = List.of(
			"gmail.com",
			"outlook.com",
			"yahoo.com",
			"icloud.com",
			"proton.me",
			"zoho.com",
			"yandex.com"
	);

	public static final String ALLOWED_EMAIL_DOMAINS_MESSAGE =
			"Email Id must use one of these domains: @gmail.com, @outlook.com, @yahoo.com, @icloud.com, @proton.me, @zoho.com, or @yandex.com.";

	private static final Set<String> ALLOWED_EMAIL_DOMAIN_SET = Set.copyOf(ALLOWED_EMAIL_DOMAINS);

	private RegistrationValidationUtils() {
	}

	public static String normalizeEmail(String emailId) {
		return emailId == null ? null : emailId.trim().toLowerCase(Locale.ROOT);
	}

	public static String normalizePhoneNo(String phoneNo) {
		return phoneNo == null ? null : phoneNo.trim();
	}

	public static boolean isAllowedEmailDomain(String emailId) {
		String normalizedEmail = normalizeEmail(emailId);
		if (normalizedEmail == null || normalizedEmail.isBlank()) {
			return false;
		}

		int separatorIndex = normalizedEmail.lastIndexOf('@');
		if (separatorIndex < 0 || separatorIndex == normalizedEmail.length() - 1) {
			return false;
		}

		String domain = normalizedEmail.substring(separatorIndex + 1);
		return ALLOWED_EMAIL_DOMAIN_SET.contains(domain);
	}
}
