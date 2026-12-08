import 'package:flutter/material.dart';
import '../../models/partner_models.dart';
import '../../theme/app_theme.dart';

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key, required this.store});

  final PartnerStore store;

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  OrderStatus _selectedStatus = OrderStatus.preparing;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        final filtered = widget.store.orders
            .where((o) => o.status == _selectedStatus)
            .toList();

        return Scaffold(
          backgroundColor: AppColors.surfaceLight,
          appBar: AppBar(
            backgroundColor: AppColors.navyBg,
            title: const Text(
              'Orders',
              style: TextStyle(fontSize: 19, fontWeight: FontWeight.w800),
            ),
          ),
          body: Column(
            children: [
              Container(
                color: AppColors.navyBg,
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 16),
                child: Row(
                  children: [
                    _OrderTabPill(
                      label: 'Preparing',
                      count: widget.store.orders
                          .where((o) => o.status == OrderStatus.preparing)
                          .length,
                      isSelected: _selectedStatus == OrderStatus.preparing,
                      onTap: () =>
                          setState(() => _selectedStatus = OrderStatus.preparing),
                    ),
                    const SizedBox(width: 8),
                    _OrderTabPill(
                      label: 'Ready',
                      count: widget.store.orders
                          .where((o) => o.status == OrderStatus.ready)
                          .length,
                      isSelected: _selectedStatus == OrderStatus.ready,
                      onTap: () =>
                          setState(() => _selectedStatus = OrderStatus.ready),
                    ),
                    const SizedBox(width: 8),
                    _OrderTabPill(
                      label: 'Past',
                      count: widget.store.orders
                          .where((o) => o.status == OrderStatus.past)
                          .length,
                      isSelected: _selectedStatus == OrderStatus.past,
                      onTap: () =>
                          setState(() => _selectedStatus = OrderStatus.past),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: filtered.isEmpty
                    ? const Center(
                        child: Text(
                          'No orders in this queue',
                          style: TextStyle(
                            color: AppColors.textMuted,
                            fontSize: 15,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      )
                    : ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 16, 16, 36),
                        itemCount: filtered.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 12),
                        itemBuilder: (context, index) {
                          final order = filtered[index];
                          return Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(
                              color: AppColors.cardWhite,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(color: AppColors.borderLight),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      '${order.id}  •  ${order.customerName}',
                                      style: const TextStyle(
                                        color: AppColors.textDark,
                                        fontSize: 15,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    Text(
                                      order.timeAgo,
                                      style: const TextStyle(
                                        color: AppColors.textMuted,
                                        fontSize: 12,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  order.outletName,
                                  style: const TextStyle(
                                    color: AppColors.accentOrange,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  order.itemsSummary,
                                  style: const TextStyle(
                                    color: AppColors.textDark,
                                    fontSize: 13.5,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      '₹${order.amount}',
                                      style: const TextStyle(
                                        color: AppColors.textDark,
                                        fontSize: 16,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    if (order.status != OrderStatus.past)
                                      ElevatedButton(
                                        style: ElevatedButton.styleFrom(
                                          backgroundColor:
                                              AppColors.accentOrange,
                                          foregroundColor: Colors.white,
                                          shape: RoundedRectangleBorder(
                                            borderRadius:
                                                BorderRadius.circular(10),
                                          ),
                                        ),
                                        onPressed: () => widget.store
                                            .advanceOrderStatus(order.id),
                                        child: Text(
                                          order.status == OrderStatus.preparing
                                              ? 'Mark Ready'
                                              : 'Handover Done',
                                          style: const TextStyle(
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ),
                                  ],
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}

class _OrderTabPill extends StatelessWidget {
  const _OrderTabPill({
    required this.label,
    required this.count,
    required this.isSelected,
    required this.onTap,
  });

  final String label;
  final int count;
  final bool isSelected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.accentOrange : AppColors.tileBg,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Text(
            '$label ($count)',
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 13,
              fontWeight: FontWeight.w700,
            ),
          ),
        ),
      ),
    );
  }
}
