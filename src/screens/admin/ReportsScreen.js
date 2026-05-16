import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  Platform,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonStyles } from '../../constants/styles';
import { Colors } from '../../constants/colors';
import DarkCard from '../../components/DarkCard';
import PremiumStatCard from '../../components/PremiumStatCard';
import Icon from '@expo/vector-icons/MaterialIcons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { dashboardAPI } from '../../services/api';

const ReportsScreen = () => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingExcel, setExportingExcel] = useState(false);

  const [stats, setStats] = useState({
    revenue: 0,
    totalRentalsCount: 0,
    pendingDues: 0,
    activeRentals: 0,
  });

  const [revenueData, setRevenueData] = useState({
    weekly: [],
    monthly: [],
    topVehicles: [],
    rentals: [],
  });

  const loadData = useCallback(async () => {
    try {
      const [statsRes, revenueRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRevenue(),
      ]);

      if (statsRes && statsRes.stats) {
        setStats(statsRes.stats);
      }

      if (revenueRes) {
        setRevenueData({
          weekly: revenueRes.weekly || [],
          monthly: revenueRes.monthly || [],
          topVehicles: revenueRes.topVehicles || [],
          rentals: revenueRes.rentals || []
        });
      }
    } catch (error) {
      console.error('Failed to load reports data:', error);
      Alert.alert('Error', 'Failed to load report data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // derived values
  const totalRevenue = stats.revenue || 0;
  const totalRentals = stats.totalRentalsCount || 0;
  const pendingDues = stats.pendingDues || 0;
  const avgRevenue = totalRentals > 0 ? Math.round(totalRevenue / totalRentals) : 0;

  // Monthly trends comparison
  const monthlyTrend = revenueData.monthly || [];
  const currentMonthRevenue = monthlyTrend.length > 0 ? monthlyTrend[monthlyTrend.length - 1].revenue : 0;
  const previousMonthRevenue = monthlyTrend.length > 1 ? monthlyTrend[monthlyTrend.length - 2].revenue : 0;

  const revenueGrowth = previousMonthRevenue > 0
    ? ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100
    : 100;

  // Weekly data
  const weeklyData = revenueData.weekly || [];
  const maxWeeklyRevenue = weeklyData.length > 0 ? Math.max(...weeklyData.map(d => d.revenue)) : 100;

  // Chart
  const maxTrendRevenue = monthlyTrend.length > 0 ? Math.max(...monthlyTrend.map(m => m.revenue)) : 100;

  const buildHtmlReport = () => {
    const rows = revenueData.rentals.map(r => `
      <tr>
        <td>${r.id}</td>
        <td>${r.customerName || 'N/A'}</td>
        <td>${r.vehicleName} ${r.vehicleModel}</td>
        <td>${new Date(r.startDate).toLocaleDateString()}</td>
        <td>${new Date(r.endDate).toLocaleDateString()}</td>
        <td>$${r.totalAmount}</td>
        <td>${r.status}</td>
        <td>${r.paymentStatus}</td>
      </tr>
    `).join('');

    return `
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 20px; color: #333; }
            h1 { text-align: center; color: #000; }
            .summary-table, .rentals-table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            .summary-table td, .rentals-table th, .rentals-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .rentals-table th { background-color: #f2f2f2; font-weight: bold; }
            .header-section { margin-bottom: 30px; }
            .stat-box { display: inline-block; width: 45%; margin-bottom: 10px; font-size: 14px; }
            .label { font-weight: bold; color: #555; }
          </style>
        </head>
        <body>
          <div class="header-section">
            <h1>Business Report</h1>
            <p style="text-align: center; color: #666;">Generated on ${new Date().toLocaleString()}</p>
          </div>

          <h3>Summary</h3>
          <div style="margin-bottom: 20px;">
            <div class="stat-box"><span class="label">Total Revenue:</span> $${totalRevenue.toLocaleString()}</div>
            <div class="stat-box"><span class="label">Total Rentals:</span> ${totalRentals}</div>
            <div class="stat-box"><span class="label">Avg Revenue/Rental:</span> $${avgRevenue.toLocaleString()}</div>
            <div class="stat-box"><span class="label">Pending Dues:</span> $${pendingDues.toLocaleString()}</div>
          </div>

          <h3>Monthly Performance</h3>
             <table class="summary-table">
            <tr><th>Month</th><th>Revenue</th></tr>
            ${monthlyTrend.map(m => `<tr><td>${m.month}</td><td>$${m.revenue.toLocaleString()}</td></tr>`).join('')}
          </table>

          <h3>Top Performing Vehicles</h3>
          <table class="summary-table">
            <tr><th>Vehicle</th><th>Rentals</th><th>Revenue</th></tr>
            ${revenueData.topVehicles.map(v => `<tr><td>${v.vehicle.name} ${v.vehicle.model}</td><td>${v.rentalCount}</td><td>$${v.revenue.toLocaleString()}</td></tr>`).join('')}
          </table>

          <h3 style="margin-top: 30px;">Recent Rentals</h3>
          <table class="rentals-table">
            <thead>
              <tr>
                <th>ID</th><th>Customer</th><th>Vehicle</th><th>Start</th><th>End</th><th>Total</th><th>Status</th><th>Payment</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </body>
      </html>
    `;
  };

  const handleExportPdf = async () => {
    setExportingPdf(true);
    try {
      const html = buildHtmlReport();
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (err) {
      Alert.alert('Error', 'Failed to generate PDF: ' + err.message);
    } finally {
      setExportingPdf(false);
    }
  };

  const handleExportExcel = async () => {
    setExportingExcel(true);
    try {
      // Create CSV content
      let csv = 'Report,Revenue & Reports - ' + new Date().toLocaleDateString() + '\n\n';

      // Summary
      csv += 'Summary\n';
      csv += `Total Revenue,$${totalRevenue}\n`;
      csv += `Total Rentals,${totalRentals}\n`;
      csv += `Avg Revenue,$${avgRevenue}\n`;
      csv += `Pending Dues,$${pendingDues}\n\n`;

      // Monthly
      csv += 'Monthly Trend\nMonth,Revenue\n';
      revenueData.monthly.forEach(m => {
        csv += `${m.month},$${m.revenue}\n`;
      });
      csv += '\n';

      // Rentals
      csv += 'Recent Rentals\nID,Customer,Vehicle,Start,End,Total,Status,Payment\n';
      revenueData.rentals.forEach(r => {
        csv += `${r.id},"${r.customerName}","${r.vehicleName} ${r.vehicleModel}",${r.startDate},${r.endDate},${r.totalAmount},${r.status},${r.paymentStatus}\n`;
      });

      const fileName = `Report_${Date.now()}.csv`;
      const path = FileSystem.documentDirectory + fileName;
      await FileSystem.writeAsStringAsync(path, csv, { encoding: 'utf8' });
      await Sharing.shareAsync(path, { UTI: '.csv', mimeType: 'text/csv' });

    } catch (err) {
      Alert.alert('Error', 'Failed to generate Excel/CSV: ' + err.message);
    } finally {
      setExportingExcel(false);
    }
  };

  if (loading) {
    return (
      <View style={[CommonStyles.container, styles.center]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={{ color: Colors.textSecondary, marginTop: 10 }}>Loading reports...</Text>
      </View>
    );
  }

  return (
    <View style={[CommonStyles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Revenue & Reports</Text>
          <Text style={styles.subtitle}>Financial overview and analytics</Text>
        </View>

        {/* Stat Cards Grid */}
        <View style={styles.statsContainer}>
          <View style={styles.statsRow}>
            <PremiumStatCard
              title="Total Revenue"
              value={`$${totalRevenue.toLocaleString()}`}
              icon={<Icon name="attach-money" size={24} color={Colors.success} />}
              color={Colors.success}
              trend={revenueGrowth}
              trendValue={revenueGrowth.toFixed(1)}
            />
            <PremiumStatCard
              title="Total Rentals"
              value={totalRentals.toString()}
              icon={<Icon name="receipt" size={24} color={Colors.primary} />}
              color={Colors.primary}
              trend={0}
              trendValue={"0.0"}
            />
          </View>
          <View style={styles.statsRow}>
            <PremiumStatCard
              title="Avg. Revenue"
              value={`$${avgRevenue.toLocaleString()}`}
              icon={<Icon name="attach-money" size={24} color={Colors.warning} />}
              color={Colors.warning}
              trend={0}
              trendValue={"0.0"}
            />
            <PremiumStatCard
              title="Pending Dues"
              value={`$${pendingDues.toLocaleString()}`}
              icon={<Icon name="receipt" size={24} color={Colors.danger} />}
              color={Colors.danger}
              trend={0}
              trendValue={"0.0"}
            />
          </View>
        </View>

        {/* Weekly Revenue Chart */}
        <DarkCard style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Weekly Revenue</Text>
            <Text style={styles.chartSubtitle}>Last 7 days</Text>
          </View>
          <View style={styles.barChartContainer}>
            <View style={styles.barChart}>
              {weeklyData.map((day, index) => {
                const barHeight = maxWeeklyRevenue > 0 ? (day.revenue / maxWeeklyRevenue) * 100 : 0;
                return (
                  <View key={index} style={styles.barItem}>
                    <View style={styles.barWrapper}>
                      <View
                        style={[
                          styles.bar,
                          {
                            height: `${Math.max(barHeight, 2)}%`, // min height 2%
                            backgroundColor: Colors.primary,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.barLabel}>{day.day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </DarkCard>

        {/* Monthly Revenue Trend */}
        <DarkCard style={styles.trendCard}>
          <View style={styles.trendHeader}>
            <Text style={styles.trendTitle}>Monthly Revenue Trend</Text>
            <Text style={styles.trendSubtitle}>Last 6 months</Text>
          </View>
          <View style={styles.lineChartContainer}>
            <View style={styles.lineChart}>
              {monthlyTrend.map((month, index) => {
                const pointHeight = maxTrendRevenue > 0 ? (month.revenue / maxTrendRevenue) * 100 : 0;
                return (
                  <View key={index} style={styles.chartPointContainer}>
                    <View
                      style={[
                        styles.chartPoint,
                        {
                          bottom: `${pointHeight}%`,
                        },
                      ]}
                    />
                    <Text style={styles.monthLabel}>{month.month}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </DarkCard>

        {/* Top Performing Vehicles */}
        <DarkCard style={styles.vehiclesCard}>
          <Text style={styles.vehiclesTitle}>Top Performing Vehicles</Text>
          <View style={styles.vehiclesList}>
            {revenueData.topVehicles.length === 0 ? (
              <Text style={{ color: Colors.textSecondary, padding: 10 }}>No data available</Text>
            ) : (
              revenueData.topVehicles.map((item, index) => (
                <View key={index} style={styles.vehicleItem}>
                  <View style={styles.vehicleInfo}>
                    <Text style={styles.vehicleName}>
                      {item.vehicle.name} {item.vehicle.model}
                    </Text>
                    <Text style={styles.vehicleRentals}>{item.rentalCount} rentals</Text>
                  </View>
                  <Text style={[styles.vehicleRevenue, { color: Colors.primary }]}>
                    ${item.revenue.toLocaleString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        </DarkCard>

        {/* Export Reports */}
        <DarkCard style={styles.exportCard}>
          <Text style={styles.exportTitle}>Export Reports</Text>
          <TouchableOpacity
            style={styles.exportItem}
            onPress={handleExportPdf}
            disabled={exportingPdf}
            activeOpacity={0.7}>
            <View style={[styles.exportIconContainer, { backgroundColor: Colors.danger + '15' }]}>
              <Icon name="picture-as-pdf" size={24} color={Colors.danger} />
            </View>
            <View style={styles.exportInfo}>
              <Text style={styles.exportItemTitle}>Export as PDF</Text>
              <Text style={styles.exportItemSubtitle}>Download full report</Text>
            </View>
            {exportingPdf ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Icon name="download" size={20} color={Colors.textSecondary} />
            )}
          </TouchableOpacity>
          <View style={styles.exportDivider} />
          <TouchableOpacity
            style={styles.exportItem}
            onPress={handleExportExcel}
            disabled={exportingExcel}
            activeOpacity={0.7}>
            <View style={[styles.exportIconContainer, { backgroundColor: Colors.success + '15' }]}>
              <Icon name="table-chart" size={24} color={Colors.success} />
            </View>
            <View style={styles.exportInfo}>
              <Text style={styles.exportItemTitle}>Export as Excel</Text>
              <Text style={styles.exportItemSubtitle}>Download spreadsheet</Text>
            </View>
            {exportingExcel ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Icon name="download" size={20} color={Colors.textSecondary} />
            )}
          </TouchableOpacity>
        </DarkCard>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  statsContainer: {
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 12,
    marginHorizontal: -6,
  },
  chartCard: {
    marginBottom: 24,
    padding: 20,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  chartSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  barChartContainer: {
    height: 200,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: '100%',
    paddingHorizontal: 8,
  },
  barItem: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
  },
  barWrapper: {
    width: '80%',
    height: '100%',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  trendCard: {
    marginBottom: 24,
    padding: 20,
  },
  trendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  trendTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    letterSpacing: -0.3,
  },
  trendSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  lineChartContainer: {
    height: 200,
    position: 'relative',
  },
  lineChart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: '100%',
    paddingHorizontal: 8,
  },
  chartPointContainer: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    position: 'relative',
  },
  chartPoint: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.secondary,
    position: 'absolute',
    borderWidth: 2,
    borderColor: Colors.surface,
    zIndex: 2,
  },
  monthLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
    marginTop: 8,
  },
  vehiclesCard: {
    marginBottom: 24,
  },
  vehiclesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  vehiclesList: {
    gap: 0,
  },
  vehicleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  vehicleRentals: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  vehicleRevenue: {
    fontSize: 18,
    fontWeight: '700',
  },
  exportCard: {
    marginBottom: 24,
  },
  exportTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  exportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  exportIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  exportInfo: {
    flex: 1,
  },
  exportItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  exportItemSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  exportDivider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: 8,
  },
});

export default ReportsScreen;
