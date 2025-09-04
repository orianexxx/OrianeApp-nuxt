export default `
SELECT
  LOWER(p.platform) AS platform,
  c.code,
  c.duration,
  c.publish_date,
  c.caption,
  c.audio_id,
  c.audio_title,
  c.audio_url,
  c.ig_play_count,
  c.like_count,
  c.comment_count,
  c.reshare_count,
  c.favorites_count,
  COALESCE(
      ((c.like_count + c.comment_count + c.reshare_count + c.favorites_count)::float / NULLIF(c.ig_play_count, 0)) * 100,
      NULL
  ) AS engagement_rate_per_views,
  COALESCE(
      ((c.like_count + c.comment_count + c.reshare_count + c.favorites_count)::float / NULLIF(p.followers_count, 0)) * 100,
      NULL
  ) AS engagement_rate_per_followers,
  c.location,
  p.user_id,
  p.username,
  CASE LOWER(p.platform)
    WHEN 'instagram' THEN 'https://instagram.com/' || p.username
    ELSE NULL
  END AS profile_url,
  p.full_name,
  p.is_verified,
  p.followers_count,
  p.following_count,
  p.posts_count,
  p.biography,
  p.profile_pic
FROM insta_content AS c
INNER JOIN insta_profiles AS p ON p.user_id = c.user_id
WHERE c.code = ANY($1);
`.trim();
