
-- Lock down SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;

-- Tighten anon insert policies with length/format checks
DROP POLICY "Newsletter anon insert" ON public.newsletter_subscribers;
CREATE POLICY "Newsletter anon insert" ON public.newsletter_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(email) BETWEEN 5 AND 254
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );

DROP POLICY "Contact anon insert" ON public.contact_messages;
CREATE POLICY "Contact anon insert" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(name) BETWEEN 1 AND 100
    AND char_length(email) BETWEEN 5 AND 254
    AND char_length(message) BETWEEN 1 AND 2000
    AND (phone IS NULL OR char_length(phone) <= 32)
    AND (subject IS NULL OR char_length(subject) <= 200)
  );

DROP POLICY "View logs anon insert" ON public.view_logs;
CREATE POLICY "View logs anon insert" ON public.view_logs FOR INSERT TO anon, authenticated
  WITH CHECK (
    (product_id IS NOT NULL OR service_id IS NOT NULL)
    AND (session_id IS NULL OR char_length(session_id) <= 128)
    AND (user_agent IS NULL OR char_length(user_agent) <= 512)
  );

DROP POLICY "Click logs anon insert" ON public.click_logs;
CREATE POLICY "Click logs anon insert" ON public.click_logs FOR INSERT TO anon, authenticated
  WITH CHECK (
    (product_id IS NOT NULL OR service_id IS NOT NULL)
    AND (session_id IS NULL OR char_length(session_id) <= 128)
    AND (user_agent IS NULL OR char_length(user_agent) <= 512)
  );
