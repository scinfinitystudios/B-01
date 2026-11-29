package com.scinfinitystudios.projectb01

import android.content.Context
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Background = Color(0xFF090A0E)
private val Panel = Color(0xFF171922)
private val Red = Color(0xFFFF303B)
private val Muted = Color(0xFF9DA3B2)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { HsPanelApp(getSharedPreferences("hspanel_settings", Context.MODE_PRIVATE)) }
    }
}

@Composable
private fun HsPanelApp(prefs: android.content.SharedPreferences) {
    var minimized by remember { mutableStateOf(false) }
    var autoHeadshot by remember { mutableStateOf(prefs.getBoolean("auto_headshot", false)) }
    var aimlock by remember { mutableStateOf(prefs.getBoolean("aimlock", false)) }
    var tracking by remember { mutableStateOf(prefs.getBoolean("tracking", false)) }
    var panelVisible by remember { mutableStateOf(prefs.getBoolean("panel_visible", true)) }

    fun save(key: String, value: Boolean) { prefs.edit().putBoolean(key, value).apply() }

    MaterialTheme(colorScheme = darkColorScheme(
        background = Background, surface = Panel, primary = Red,
        onBackground = Color.White, onSurface = Color.White
    )) {
        Surface(Modifier.fillMaxSize(), color = Background) {
            Box(Modifier.fillMaxSize().padding(18.dp), contentAlignment = Alignment.Center) {
                if (minimized) {
                    Surface(
                        modifier = Modifier.size(76.dp).clickable { minimized = false },
                        shape = RoundedCornerShape(22.dp), color = Red
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text("HS", color = Color.White, fontWeight = FontWeight.Black, fontSize = 24.sp)
                        }
                    }
                } else {
                    Card(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(22.dp),
                        colors = CardDefaults.cardColors(containerColor = Panel)
                    ) {
                        Column(
                            Modifier.padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Column(Modifier.weight(1f)) {
                                    Text("HSPANEL", color = Red, fontSize = 25.sp, fontWeight = FontWeight.Black)
                                    Text("ANDROID CONTROL PANEL", color = Muted, fontSize = 10.sp, letterSpacing = 1.5.sp)
                                }
                                Text("—", color = Color.White, fontSize = 28.sp,
                                    modifier = Modifier.clickable { minimized = true }.padding(horizontal = 10.dp))
                            }
                            HorizontalDivider(color = Color(0xFF303340))
                            Text("CONTROLES", color = Muted, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            PanelSwitch("Auto Headshot", autoHeadshot) {
                                autoHeadshot = it; save("auto_headshot", it)
                            }
                            PanelSwitch("Aimlock", aimlock) {
                                aimlock = it; save("aimlock", it)
                            }
                            PanelSwitch("Target Tracking", tracking) {
                                tracking = it; save("tracking", it)
                            }
                            PanelSwitch("Panel Visible", panelVisible) {
                                panelVisible = it; save("panel_visible", it)
                            }
                            Text(
                                "Controles de demostración: no se conectan a Free Fire ni automatizan la puntería.",
                                color = Muted, fontSize = 11.sp, lineHeight = 16.sp
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun PanelSwitch(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit) {
    Row(
        Modifier.fillMaxWidth().background(Color(0xFF222530), RoundedCornerShape(13.dp))
            .padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(label, modifier = Modifier.weight(1f), color = Color.White, fontWeight = FontWeight.SemiBold)
        Switch(checked = checked, onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(checkedThumbColor = Color.White, checkedTrackColor = Red))
    }
}
