package com.elisha.mdbuilder

import com.intellij.ide.BrowserUtil
import com.intellij.openapi.project.DumbAware
import com.intellij.openapi.project.Project
import com.intellij.openapi.wm.ToolWindow
import com.intellij.openapi.wm.ToolWindowFactory
import com.intellij.ui.JBColor
import com.intellij.ui.content.ContentFactory
import com.intellij.ui.jcef.JBCefApp
import com.intellij.ui.jcef.JBCefBrowser
import com.intellij.ui.jcef.JBCefJSQuery
import java.awt.BorderLayout
import java.awt.GridBagLayout
import javax.swing.JButton
import javax.swing.JLabel
import javax.swing.JPanel

class MdBuilderToolWindowFactory : ToolWindowFactory, DumbAware {

    override fun createToolWindowContent(project: Project, toolWindow: ToolWindow) {
        val contentFactory = ContentFactory.getInstance()

        if (!JBCefApp.isSupported()) {
            val fallback = createFallbackPanel()
            val content = contentFactory.createContent(fallback, "", false)
            toolWindow.contentManager.addContent(content)
            return
        }

        val browser = JBCefBrowser()
        val isDev = System.getProperty("mdbuilder.dev") == "true"

        val jsQuery = JBCefJSQuery.create(browser)
        jsQuery.addHandler { request ->
            val response = "{\"success\":true,\"message\":\"Received in ${project.name}\"}"
            JBCefJSQuery.Response(response)
        }

        browser.jbCefClient.addLoadHandler(object : org.cef.handler.CefLoadHandlerAdapter() {
            override fun onLoadEnd(
                cefBrowser: org.cef.browser.CefBrowser,
                frame: org.cef.browser.CefFrame,
                httpStatusCode: Int
            ) {
                if (frame.isMain) {
                    val theme = if (JBColor.isBright()) "light" else "dark"
                    cefBrowser.executeJavaScript(
                        """
                        window.__ANDROID_STUDIO_THEME__ = '$theme';
                        window.__sendToStudio__ = function(payload, onSuccess, onError) {
                            ${jsQuery.inject("payload", "onSuccess", "onError")}
                        };
                        """.trimIndent(),
                        cefBrowser.url,
                        0
                    )
                }
            }
        }, browser.cefBrowser)

        val targetUrl = if (isDev) "http://localhost:5173" else "http://localhost:5173"
        browser.loadURL(targetUrl)

        val panel = JPanel(BorderLayout()).apply {
            add(browser.component, BorderLayout.CENTER)
        }

        val content = contentFactory.createContent(panel, "", false)
        toolWindow.contentManager.addContent(content)
    }

    private fun createFallbackPanel(): JPanel {
        val panel = JPanel(GridBagLayout())
        val label = JLabel("JCEF browser runtime is unavailable in this IDE version. ")
        val openBtn = JButton("Open Web App").apply {
            addActionListener { BrowserUtil.browse("http://localhost:5173") }
        }
        panel.add(label)
        panel.add(openBtn)
        return panel
    }
}
