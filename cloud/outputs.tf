output "cloudfront_id" {
  description = "CloudFront distribution ID of slav.academy"
  value       = module.website-static-cloudfront-s3.cloudfront_ids["main"]
}

output "cdn_cloudfront_id" {
  description = "CloudFront distribution ID of cdn.slav.academy"
  value       = module.website-static-cloudfront-s3.cloudfront_ids["cdn"]
}

output "bucket_names" {
  value = module.website-static-cloudfront-s3.bucket_names
}
