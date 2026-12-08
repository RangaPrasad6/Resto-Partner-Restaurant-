import 'package:flutter/material.dart';

enum BookingStatus { ongoing, scheduled, completed, cancelled }

enum EarningsPeriod { daily, weekly, monthly }

class BookingItem {
  BookingItem({
    required this.id,
    required this.clientName,
    required this.shootType,
    required this.timeLabel,
    required this.dateBadge,
    required this.date,
    required this.location,
    required this.amount,
    required this.status,
    this.selfieVerified = false,
  });

  final String id;
  final String clientName;
  final String shootType;
  final String timeLabel;
  final String dateBadge;
  final DateTime date;
  final String location;
  final double amount;
  BookingStatus status;
  bool selfieVerified;

  String get statusLabel {
    switch (status) {
      case BookingStatus.ongoing:
        return 'Ongoing';
      case BookingStatus.scheduled:
        return 'Accepted';
      case BookingStatus.completed:
        return 'Shoot Completed';
      case BookingStatus.cancelled:
        return 'Cancelled';
    }
  }

  bool get isActive =>
      status == BookingStatus.ongoing || status == BookingStatus.scheduled;
}

class SongItem {
  const SongItem({
    required this.id,
    required this.title,
    required this.artist,
    required this.category,
    required this.duration,
    required this.accentColors,
  });

  final String id;
  final String title;
  final String artist;
  final String category;
  final String duration;
  final List<Color> accentColors;
}

class ReviewItem {
  const ReviewItem({
    required this.id,
    required this.clientName,
    required this.timeAgo,
    required this.rating,
    this.comment,
  });

  final String id;
  final String clientName;
  final String timeAgo;
  final double rating;
  final String? comment;
}

class CommunityMessage {
  const CommunityMessage({
    required this.id,
    required this.sender,
    required this.title,
    required this.body,
    required this.timeLabel,
    required this.isFromAdmin,
  });

  final String id;
  final String sender;
  final String? title;
  final String body;
  final String timeLabel;
  final bool isFromAdmin;
}

class EarningsSnapshot {
  const EarningsSnapshot({
    required this.label,
    required this.amount,
    required this.totalBookings,
    required this.cancelledShoots,
    required this.series,
    required this.xLabels,
    required this.activeIndex,
  });

  final String label;
  final double amount;
  final int totalBookings;
  final int cancelledShoots;
  final List<double> series;
  final List<String> xLabels;
  final int activeIndex;
}

class PartnerStore extends ChangeNotifier {
  String partnerName = 'Harsha';
  bool isOnline = false;
  double walletEarnings = 2467.00;

  EarningsPeriod earningsPeriod = EarningsPeriod.daily;
  int selectedEarningsDayIndex = 4; // Thu

  String selectedSongCategory = 'For you';
  String songSearchQuery = '';
  String? playingSongId;

  DateTime selectedCalendarMonth = DateTime(2025, 8);
  DateTime selectedCalendarDay = DateTime(2025, 8, 14);

  final List<BookingItem> bookings = [
    BookingItem(
      id: 'BK-101',
      clientName: 'Rishabh Singh',
      shootType: 'Schedule Booking',
      timeLabel: '12:00 PM',
      dateBadge: 'Nov 22',
      date: DateTime(2025, 8, 17),
      location: 'Jubilee Hills, Hyderabad',
      amount: 1499.0,
      status: BookingStatus.scheduled,
    ),
    BookingItem(
      id: 'BK-102',
      clientName: 'Rishabh Singh',
      shootType: 'Schedule Booking',
      timeLabel: '03:30 PM',
      dateBadge: 'Nov 22',
      date: DateTime(2025, 8, 18),
      location: 'Banjara Hills, Hyderabad',
      amount: 1299.0,
      status: BookingStatus.ongoing,
    ),
    BookingItem(
      id: 'BK-103',
      clientName: 'Rishabh Singh',
      shootType: 'Schedule Booking',
      timeLabel: '12:00 PM',
      dateBadge: 'Nov 22',
      date: DateTime(2025, 8, 9),
      location: 'Gachibowli, Hyderabad',
      amount: 1199.0,
      status: BookingStatus.completed,
      selfieVerified: true,
    ),
    BookingItem(
      id: 'BK-104',
      clientName: 'Rishabh Singh',
      shootType: 'Client Booking',
      timeLabel: '12:00 PM',
      dateBadge: 'Nov 22',
      date: DateTime(2025, 8, 22),
      location: 'Madhapur, Hyderabad',
      amount: 999.0,
      status: BookingStatus.cancelled,
    ),
    BookingItem(
      id: 'BK-105',
      clientName: 'Ananya Verma',
      shootType: 'Wedding Reel',
      timeLabel: '05:00 PM',
      dateBadge: 'Aug 25',
      date: DateTime(2025, 8, 25),
      location: 'Taj Falaknuma, Hyderabad',
      amount: 2499.0,
      status: BookingStatus.scheduled,
    ),
  ];

  // Booking counts per day for Aug 2025 matching the reference calendar.
  final Map<int, int> aug2025Counts = const {
    9: 2,
    17: 4,
    18: 5,
    20: 2,
    22: 6,
    25: 1,
    31: 2,
  };

  final List<SongItem> songs = const [
    SongItem(
      id: 's1',
      title: 'Barbaad ( "From Saiyaara" )',
      artist: 'The Rish, Jubin Nautiyal',
      category: 'For you',
      duration: '03:24',
      accentColors: [Color(0xFF475569), Color(0xFF0F172A)],
    ),
    SongItem(
      id: 's2',
      title: 'Sirra',
      artist: 'Guru Randhawa, Kiran Bajwa, Rony Ajnal',
      category: 'For you',
      duration: '02:58',
      accentColors: [Color(0xFF0284C7), Color(0xFF1E293B)],
    ),
    SongItem(
      id: 's3',
      title: 'Pardesiya - From "Param Sundari"',
      artist: 'Sachin-Jigar, Sonu Nigam, Krishnakali Saha',
      category: 'Wedding',
      duration: '03:41',
      accentColors: [Color(0xFF15803D), Color(0xFF14532D)],
    ),
    SongItem(
      id: 's4',
      title: 'Thodi Si Daaru',
      artist: 'AP Dhillon, Shreya Ghoshal',
      category: 'Car',
      duration: '03:05',
      accentColors: [Color(0xFF9333EA), Color(0xFF3B0764)],
    ),
    SongItem(
      id: 's5',
      title: 'Kesariya (Reel Edit)',
      artist: 'Arijit Singh, Pritam',
      category: 'Wedding',
      duration: '02:45',
      accentColors: [Color(0xFFEA580C), Color(0xFF7C2D12)],
    ),
    SongItem(
      id: 's6',
      title: 'Happy Birthday Groove',
      artist: 'DJ Shadow, Neha Kakkar',
      category: 'Birthday',
      duration: '02:18',
      accentColors: [Color(0xFFDB2777), Color(0xFF831843)],
    ),
    SongItem(
      id: 's7',
      title: 'Night Drive Bass',
      artist: 'Karan Aujla, Ikky',
      category: 'Car',
      duration: '02:50',
      accentColors: [Color(0xFFDC2626), Color(0xFF450A0A)],
    ),
  ];

  final List<ReviewItem> reviews = const [
    ReviewItem(
      id: 'r1',
      clientName: 'Rishabh Singh',
      timeAgo: '12 Days ago',
      rating: 4.0,
      comment: 'Great Experience',
    ),
    ReviewItem(
      id: 'r2',
      clientName: 'Santosh',
      timeAgo: '03 Days ago',
      rating: 2.0,
    ),
    ReviewItem(
      id: 'r3',
      clientName: 'Surya',
      timeAgo: '05 Days ago',
      rating: 3.0,
    ),
    ReviewItem(
      id: 'r4',
      clientName: 'Manoj',
      timeAgo: '08 Days ago',
      rating: 4.0,
    ),
    ReviewItem(
      id: 'r5',
      clientName: 'Rishabh Singh',
      timeAgo: '18 Days ago',
      rating: 4.0,
    ),
  ];

  final List<int> ratingDistribution = const [18, 42, 36, 16, 52];
  final int totalReviews = 114;
  final double averageRating = 4.5;

  final List<CommunityMessage> communityMessages = [
    const CommunityMessage(
      id: 'm1',
      sender: 'Flashoot Admin',
      title: 'Welcome to Partner Community',
      body:
          "We're excited to have you onboard! This is your space to stay updated on new bookings, important announcements, and community support.\n\nKeep your availability updated so you never miss a shoot.",
      timeLabel: '9:41 AM',
      isFromAdmin: true,
    ),
  ];

  void toggleOnline(bool value) {
    isOnline = value;
    notifyListeners();
  }

  void setEarningsPeriod(EarningsPeriod period) {
    earningsPeriod = period;
    selectedEarningsDayIndex = period == EarningsPeriod.daily ? 4 : 3;
    notifyListeners();
  }

  void selectEarningsDay(int index) {
    selectedEarningsDayIndex = index;
    notifyListeners();
  }

  EarningsSnapshot get currentEarningsSnapshot {
    switch (earningsPeriod) {
      case EarningsPeriod.daily:
        return EarningsSnapshot(
          label: 'Today Earnings',
          amount: 3578.89,
          totalBookings: 6,
          cancelledShoots: 0,
          series: const [0.35, 0.22, 0.45, 0.30, 0.62, 0.78, 0.92],
          xLabels: const ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
          activeIndex: selectedEarningsDayIndex.clamp(0, 6),
        );
      case EarningsPeriod.weekly:
        return EarningsSnapshot(
          label: 'Weekly Earnings',
          amount: 18420.50,
          totalBookings: 21,
          cancelledShoots: 1,
          series: const [0.42, 0.55, 0.48, 0.72, 0.68, 0.85, 0.90],
          xLabels: const ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
          activeIndex: selectedEarningsDayIndex.clamp(0, 6),
        );
      case EarningsPeriod.monthly:
        return EarningsSnapshot(
          label: 'Monthly Earnings',
          amount: 74250.00,
          totalBookings: 84,
          cancelledShoots: 3,
          series: const [0.30, 0.45, 0.58, 0.64, 0.80, 0.74, 0.95],
          xLabels: const ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
          activeIndex: selectedEarningsDayIndex.clamp(0, 6),
        );
    }
  }

  void setSongCategory(String category) {
    selectedSongCategory = category;
    notifyListeners();
  }

  void setSongSearch(String query) {
    songSearchQuery = query;
    notifyListeners();
  }

  void togglePlaySong(String songId) {
    playingSongId = playingSongId == songId ? null : songId;
    notifyListeners();
  }

  List<SongItem> get filteredSongs {
    return songs.where((song) {
      final matchesCategory =
          selectedSongCategory == 'For you' ||
          song.category == selectedSongCategory;
      final q = songSearchQuery.trim().toLowerCase();
      final matchesSearch =
          q.isEmpty ||
          song.title.toLowerCase().contains(q) ||
          song.artist.toLowerCase().contains(q);
      return matchesCategory && matchesSearch;
    }).toList();
  }

  void selectCalendarDay(DateTime day) {
    selectedCalendarDay = day;
    notifyListeners();
  }

  void changeCalendarMonth(int deltaMonths) {
    selectedCalendarMonth = DateTime(
      selectedCalendarMonth.year,
      selectedCalendarMonth.month + deltaMonths,
    );
    selectedCalendarDay = DateTime(
      selectedCalendarMonth.year,
      selectedCalendarMonth.month,
      1,
    );
    notifyListeners();
  }

  int bookingCountForDay(int day) {
    if (selectedCalendarMonth.year == 2025 &&
        selectedCalendarMonth.month == 8) {
      return aug2025Counts[day] ?? 0;
    }
    return (day % 7 == 0) ? 2 : 0;
  }

  List<BookingItem> bookingsForSelectedDay() {
    final count = bookingCountForDay(selectedCalendarDay.day);
    if (count == 0) return [];
    final matching = bookings
        .where(
          (b) =>
              b.date.year == selectedCalendarDay.year &&
              b.date.month == selectedCalendarDay.month &&
              b.date.day == selectedCalendarDay.day,
        )
        .toList();
    if (matching.isNotEmpty) return matching;
    return [
      BookingItem(
        id: 'CAL-${selectedCalendarDay.day}',
        clientName: 'Rishabh Singh',
        shootType: 'Schedule Booking',
        timeLabel: '04:00 PM',
        dateBadge: 'Aug ${selectedCalendarDay.day}',
        date: selectedCalendarDay,
        location: 'Hitech City, Hyderabad',
        amount: 1499.0,
        status: BookingStatus.scheduled,
      ),
    ];
  }

  void markSelfieVerified(String bookingId) {
    for (final b in bookings) {
      if (b.id == bookingId) {
        b.selfieVerified = true;
        if (b.status == BookingStatus.scheduled) {
          b.status = BookingStatus.ongoing;
        }
      }
    }
    notifyListeners();
  }

  void sendCommunityMessage(String text) {
    final trimmed = text.trim();
    if (trimmed.isEmpty) return;
    communityMessages.add(
      CommunityMessage(
        id: 'm-${DateTime.now().millisecondsSinceEpoch}',
        sender: partnerName,
        title: null,
        body: trimmed,
        timeLabel: 'Just now',
        isFromAdmin: false,
      ),
    );
    notifyListeners();
  }
}
