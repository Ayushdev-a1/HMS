import { useMemo, useState, useRef, useEffect } from 'react';
import { Animated, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Slot, usePathname, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, Spacing, Typography } from '../../utils/constants';

const navigationItems = [
  { label: 'Dashboard', icon: 'view-dashboard', href: '/(staff)/dashboard' },
  { label: 'Patients', icon: 'account-group', href: '/(staff)/patients' },
  { label: 'Billing', icon: 'file-document-outline', href: '/(staff)/billing' },
  { label: 'Inventory', icon: 'archive-outline', href: '/(staff)/inventory' },
  { label: 'More', icon: 'dots-horizontal', href: '/(staff)/more' },
] as const;

export default function StaffLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const [collapsed, setCollapsed] = useState(false); // desktop collapsed state
  const [drawerOpen, setDrawerOpen] = useState(false); // mobile drawer open state
  
  const currentTitle = useMemo(
    () => navigationItems.find((item) => pathname.startsWith(item.href))?.label ?? 'MediCare HMS',
    [pathname]
  );

  const minWidth = 88;
  const maxWidth = 270;
  const sidebarWidth = collapsed ? minWidth : maxWidth;
  const isCompact = width < 900;

  const widthAnim = useRef(new Animated.Value(sidebarWidth)).current;
  const labelOpacity = useRef(new Animated.Value(collapsed ? 0 : 1)).current;
  const drawerTranslate = useRef(new Animated.Value(-Math.min(width - 48, 320))).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: collapsed ? minWidth : maxWidth,
      duration: 240,
      useNativeDriver: false,
    }).start();

    Animated.timing(labelOpacity, {
      toValue: collapsed ? 0 : 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [collapsed, widthAnim, labelOpacity]);

  // Sync layout state on width changes: switch to desktop mode closes drawer
  useEffect(() => {
    if (isCompact) {
      // keep drawer closed by default on mobile
      setDrawerOpen(false);
      setCollapsed(true);
    } else {
      setDrawerOpen(false);
      setCollapsed(false);
    }
    // reset animated value base on width
    drawerTranslate.setValue(-Math.min(width - 48, 320));
  }, [isCompact, width, drawerTranslate]);

  useEffect(() => {
    // animate mobile drawer in/out based on drawerOpen
    Animated.timing(drawerTranslate, {
      toValue: drawerOpen ? 0 : -Math.min(width - 48, 320),
      duration: 260,
      useNativeDriver: true,
    }).start();
  }, [drawerOpen, drawerTranslate, width]);

  return (
    <View style={styles.shell}>
      {!isCompact && (
        <Animated.View style={[styles.sidebar, { width: widthAnim }]}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <MaterialCommunityIcons name="hospital-building" size={22} color={Colors.primary} />
            </View>
            <Animated.View style={{ opacity: labelOpacity }}>
              {!collapsed && (
                <View>
                  <Text style={styles.brandTitle}>MediCare HMS</Text>
                  <Text style={styles.brandSubtitle}>Staff workspace</Text>
                </View>
              )}
            </Animated.View>
          </View>

          <Pressable style={styles.collapseButton} onPress={() => setCollapsed((value) => !value)}>
            <MaterialCommunityIcons name={collapsed ? 'chevron-right' : 'chevron-left'} size={18} color={Colors.textPrimary} />
            {!collapsed && <Text style={styles.collapseText}>Collapse</Text>}
          </Pressable>

          <View style={styles.navList}>
            {navigationItems.map((item) => {
              const active = pathname.startsWith(item.href);

              return (
                <Pressable
                  key={item.label}
                  onPress={() => router.push(item.href)}
                  style={[styles.navItem, active && styles.navItemActive]}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={20}
                    color={active ? Colors.primary : Colors.textSecondary}
                  />
                  <Animated.View style={{ opacity: labelOpacity }}>
                    {!collapsed && (
                      <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                    )}
                  </Animated.View>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>
      )}

      <View style={styles.contentArea}>
        <View style={styles.topbar}>
          <View>
            <Text style={styles.pageTitle}>{currentTitle}</Text>
            <Text style={styles.pageSubtitle}>Use the left panel to switch modules</Text>
          </View>

          {isCompact ? (
            <Pressable style={styles.menuButton} onPress={() => setDrawerOpen((v) => !v)}>
              <MaterialCommunityIcons name={drawerOpen ? 'close' : 'menu'} size={20} color={Colors.textPrimary} />
            </Pressable>
          ) : (
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>Live staff mode</Text>
            </View>
          )}
        </View>

        <View style={styles.contentCard}>
          <Slot />
        </View>
      </View>

      {isCompact && drawerOpen && (
        <Pressable style={styles.backdrop} onPress={() => setDrawerOpen(false)}>
          <Animated.View style={[styles.mobileDrawer, { width: Math.min(width - 48, 320), transform: [{ translateX: drawerTranslate }] }]}>
            <View style={styles.brandRow}>
              <View style={styles.brandMark}>
                <MaterialCommunityIcons name="hospital-building" size={22} color={Colors.primary} />
              </View>
              <View>
                <Text style={styles.brandTitle}>MediCare HMS</Text>
                <Text style={styles.brandSubtitle}>Staff workspace</Text>
              </View>
            </View>

            <View style={styles.navList}>
              {navigationItems.map((item) => {
                const active = pathname.startsWith(item.href);

                return (
                  <Pressable
                    key={item.label}
                      onPress={() => {
                        setDrawerOpen(false);
                        router.push(item.href);
                      }}
                    style={[styles.navItem, active && styles.navItemActive]}
                  >
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={20}
                      color={active ? Colors.primary : Colors.textSecondary}
                    />
                    <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.background,
    height: '100%',
    // On web ensure the shell fills the viewport so nested scroll areas calculate correctly
    // Use `any` cast because '100vh' isn't part of RN DimensionValue types.
    ...(typeof window !== 'undefined' ? { height: ('100vh' as any) } : {}),
  },
  sidebar: {
    backgroundColor: Colors.surface,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
    padding: Spacing.base,
    gap: Spacing.base,
    ...Shadow.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.bold,
    fontSize: Typography.size.md,
  },
  brandSubtitle: {
    color: Colors.textSecondary,
    fontSize: Typography.size.xs,
    marginTop: 2,
  },
  collapseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  collapseText: {
    color: Colors.textPrimary,
    fontFamily: Typography.fontFamily.semibold,
  },
  navList: {
    gap: 8,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: Radius.md,
  },
  navItemActive: {
    backgroundColor: Colors.primaryLight,
  },
  navLabel: {
    color: Colors.textSecondary,
    fontFamily: Typography.fontFamily.semibold,
  },
  navLabelActive: {
    color: Colors.primary,
  },
  contentArea: {
    flex: 1,
    padding: Spacing.base,
    gap: Spacing.base,
    minHeight: 0,
    height: '100%',
    overflow: 'scroll',
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pageTitle: {
    color: Colors.textPrimary,
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.bold,
  },
  pageSubtitle: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  statusPill: {
    backgroundColor: Colors.successLight,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusText: {
    color: Colors.success,
    fontFamily: Typography.fontFamily.semibold,
    fontSize: Typography.size.xs,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  contentCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: Radius.xl,
    overflow: 'scroll',
    minHeight: 0,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  mobileDrawer: {
    height: '100%',
    backgroundColor: Colors.surface,
    padding: Spacing.base,
    gap: Spacing.base,
    ...Shadow.md,
  },
});