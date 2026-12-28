class Endpoints {
  static const bool hasConfiguredServer = bool.hasEnvironment('OTD_API_BASE_URL');
  // Override with --dart-define=OTD_API_BASE_URL=https://host/api on devices.
  static const String baseUrl = String.fromEnvironment(
    'OTD_API_BASE_URL',
    defaultValue: 'http://localhost:5000/api',
  );

  // Auth
  static const String register = '/auth/register';
  static const String login = '/auth/login';
  static const String refreshToken = '/auth/refresh';
  static const String logout = '/auth/logout';
  static const String profile = '/profile';

  // Wardrobe
  static const String wardrobe = '/wardrobe';
  static const String recognizeGarment = '/wardrobe/recognize';
  static String uploadWardrobeImage(String itemId) =>
      '/wardrobe/${Uri.encodeComponent(itemId)}/image';
  static const String wardrobeIntelligence = '/wardrobe-intelligence';

  // Outfits
  static const String outfitRecommendations = '/ai/pipeline';
  static const String generateOutfit = '/outfits/generate';
  static const String outfitHistory = '/outfits/history';

  // Virtual Try-On
  static const String virtualTryOn = '/virtual-try-on';

  // Venues & Weather
  static const String venues = '/venues';
  static const String weather = '/weather';

  // Social
  static const String socialFeed = '/social/feed';
  static String socialLike(String postId) =>
      '/social/${Uri.encodeComponent(postId)}/like';

  // Shopping
  static const String shoppingRecommendations = '/shopping';
}
