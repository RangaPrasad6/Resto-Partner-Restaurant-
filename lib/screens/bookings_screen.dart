import 'package:flutter/material.dart';
import '../models/partner_models.dart';
import '../theme/app_theme.dart';
import '../widgets/common_widgets.dart';
import 'calendar_screen.dart';
import 'take_selfie_screen.dart';

class BookingsScreen extends StatefulWidget {
  const BookingsScreen({super.key, required this.store});

  final PartnerStore store;

  @override
  State<BookingsScreen> createState() => _BookingsScreenState();
}

class _BookingsScreenState extends State<BookingsScreen> {
  String _selectedFilter = 'All';

  static const _filters = ['All', 'Ongoing', 'Scheduled', 'Cancelled'];

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        final all = widget.store.bookings;
        final filtered = all.where((b) {
          switch (_selectedFilter) {
            case 'Ongoing':
              return b.status == BookingStatus.ongoing;
            case 'Scheduled':
              return b.status == BookingStatus.scheduled;
            case 'Cancelled':
              return b.status == BookingStatus.cancelled;
            default:
              return true;
          }
        }).toList();

        final activeOrders = filtered.where((b) => b.isActive).toList();
        final previousOrders = filtered.where((b) => !b.isActive).toList();

        return Scaffold(
          backgroundColor: AppColors.bg,
          appBar: AppBar(
            leading: IconButton(
              icon: const Icon(Icons.chevron_left_rounded, size: 28),
              onPressed: () => Navigator.pop(context),
            ),
            title: const Text('My Bookings'),
            actions: [
              IconButton(
                tooltip: 'Booking Calendar',
                icon: const Icon(Icons.calendar_month_outlined),
                onPressed: () => Navigator.push(
                  context,
                  MaterialPageRoute<void>(
                    builder: (_) => CalendarScreen(store: widget.store),
                  ),
                ),
              ),
            ],
          ),
          body: Column(
            children: [
              // Filter pills
              SizedBox(
                height: 44,
                child: ListView.separated(
                  padding: const EdgeInsets.symmetric(horizontal: 18),
                  scrollDirection: Axis.horizontal,
                  itemCount: _filters.length,
                  separatorBuilder: (_, _) => const SizedBox(width: 8),
                  itemBuilder: (context, index) {
                    final filter = _filters[index];
                    final selected = _selectedFilter == filter;
                    return GestureDetector(
                      onTap: () => setState(() => _selectedFilter = filter),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 18,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: selected
                              ? AppColors.crimson
                              : AppColors.surface,
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(
                            color: selected
                                ? AppColors.crimson
                                : AppColors.surfaceBorder,
                          ),
                        ),
                        alignment: Alignment.center,
                        child: Text(
                          filter,
                          style: TextStyle(
                            color: selected
                                ? Colors.white
                                : AppColors.textSecondary,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 10),
              Expanded(
                child: filtered.isEmpty
                    ? const Center(
                        child: Text(
                          'No bookings in this category.',
                          style: TextStyle(color: AppColors.textSecondary),
                        ),
                      )
                    : ListView(
                        padding: const EdgeInsets.fromLTRB(18, 6, 18, 24),
                        children: [
                          if (activeOrders.isNotEmpty) ...[
                            const Padding(
                              padding: EdgeInsets.only(bottom: 10),
                              child: Text(
                                'Active Orders',
                                style: TextStyle(
                                  color: AppColors.textSecondary,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                            for (final b in activeOrders)
                              BookingCard(
                                booking: b,
                                onViewDetails: () => showBookingDetailsSheet(
                                  context: context,
                                  booking: b,
                                  onTakeSelfie: () => Navigator.push(
                                    context,
                                    MaterialPageRoute<void>(
                                      builder: (_) => TakeSelfieScreen(
                                        store: widget.store,
                                        bookingId: b.id,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            const SizedBox(height: 8),
                          ],
                          if (previousOrders.isNotEmpty) ...[
                            const Padding(
                              padding: EdgeInsets.only(bottom: 10),
                              child: Text(
                                'Previous orders',
                                style: TextStyle(
                                  color: AppColors.textSecondary,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                            for (final b in previousOrders)
                              BookingCard(
                                booking: b,
                                onViewDetails: () => showBookingDetailsSheet(
                                  context: context,
                                  booking: b,
                                  onTakeSelfie: () => Navigator.push(
                                    context,
                                    MaterialPageRoute<void>(
                                      builder: (_) => TakeSelfieScreen(
                                        store: widget.store,
                                        bookingId: b.id,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                          ],
                        ],
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}
